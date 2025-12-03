import { Inject, Injectable, Req } from '@nestjs/common';
import {
  CreateMortgageProfileDto,
  MortgagePaymentScheduleDto,
  MortgageProfileResponseDto
} from './dto/mortgage.dto';
import { Decimal } from 'decimal.js/decimal';
import { MortgageHelper } from './helpers/mortgage.helper';
import { Database } from 'src/database/schema';
import { mortgageCalculations } from './schemas/mortgage-calculation';
import { mortgageProfiles } from './schemas/mortgage-profile';
import { webcrypto as crypto } from 'node:crypto';
import { UsersService } from '../user/users.service';
import { AccountService } from '../account/account.service';

@Injectable()
export class MortgageService {
  constructor(
    private readonly mortgageHelper: MortgageHelper,
    @Inject('DATABASE') private readonly db: Database,
    private readonly userService: UsersService,
    private readonly accountService: AccountService
  ) {}

  public async calculate(
    body: CreateMortgageProfileDto,
    userId: string
  ): Promise<MortgageProfileResponseDto> {
    const account = await this.accountService.findById(userId);
    if (account == null) {
      throw new Error('Аккаунт не найден');
    }

    const user = await this.userService.findByUserName(account.login);
    if (user == null) {
      throw new Error('Пользователь не найден');
    }
    const matCapital = body.matCapitalAmount;
    const initBody = new Decimal(body.propertyPrice);
    //Общее количество месяцев
    const loanMonthCount = new Decimal(body.loanTermYears).mul(12);

    //Сумма кредита
    const creditBody = initBody
      .minus(body.downPaymentAmount)
      .minus(matCapital ?? 0);

    const realEstateMaxDeductionAmount =
      process.env.REAL_ESTATE_MAX_DEDUCTION || 2_000_000;

    const percentMaxDeductionAmount =
      process.env.PERCENT_ESTATE_MAX_DEDUCTION || 3_000_000;

    const realEstateTaxDeduction = this.mortgageHelper.getTaxDeduction(
      creditBody,
      new Decimal(realEstateMaxDeductionAmount)
    );
    //Месячная процентная ставка
    const monthlyInterestRate = this.mortgageHelper.getMonthlyInterestRate(
      new Decimal(body.interestRate)
    );

    //Ежемесячный платеж
    const monthlyPayment = this.mortgageHelper.getMonthlyPayment(
      creditBody,
      monthlyInterestRate,
      loanMonthCount
    );

    //Общая сумма выплат
    const totalPaymentSum = this.mortgageHelper.getTotalPaymentSum(
      monthlyPayment,
      loanMonthCount
    );

    //Переплата по кредиту
    const overPayment = this.mortgageHelper.getOverPayment(
      creditBody,
      loanMonthCount
    );

    const overPayPercentTaxDeduction = this.mortgageHelper.getTaxDeduction(
      overPayment,
      new Decimal(percentMaxDeductionAmount)
    );
    // Максимально возможный налоговый вычет
    const totalPossibleDeduction = realEstateTaxDeduction.add(
      overPayPercentTaxDeduction
    );

    const schedule: MortgagePaymentScheduleDto =
      this.mortgageHelper.getPaymentSchedule(
        totalPaymentSum,
        monthlyPayment,
        monthlyInterestRate,
        loanMonthCount.toNumber()
      );

    const savingsDueMotherCapital = matCapital
      ? this.calculateMaternityCapitalSavings(
          new Decimal(matCapital),
          monthlyInterestRate,
          loanMonthCount
        )
      : new Decimal(0);

    const mortgageProfileData = {
      id: crypto.randomUUID(),
      propertyPrice: body.propertyPrice.toString(),
      propertyType: body.propertyType,
      userId: user.tgId,
      downPaymentAmount: body.downPaymentAmount.toString(),
      matCapitalAmount: body.matCapitalAmount
        ? body.matCapitalAmount.toString()
        : null,
      matCapitalIncluded: (body.matCapitalAmount ?? 0) > 0,
      loanTermYears: body.loanTermYears,
      interestRate: body.interestRate.toString()
    };

    await this.db.insert(mortgageProfiles).values(mortgageProfileData);

    const recommendedIncome = monthlyPayment.mul(2.5);
    const mortgageCalculationData = {
      id: crypto.randomUUID(),
      userId: user.tgId,
      mortgageProfileId: mortgageProfileData.id,
      monthlyPayment: monthlyPayment.toString(),
      totalPayment: totalPaymentSum.toString(),
      totalOverpaymentAmount: overPayment.toString(),
      possibleTaxDeduction: totalPossibleDeduction.toString(),
      savingsDueMotherCapital: savingsDueMotherCapital.toFixed(2),
      recommendedIncome: recommendedIncome.toString(),
      paymentSchedule: JSON.stringify(schedule)
    };

    await this.db.insert(mortgageCalculations).values(mortgageCalculationData);

    const response = new MortgageProfileResponseDto();
    response.monthlyPayment = parseFloat(monthlyPayment.toFixed(2));
    response.totalPayment = parseFloat(totalPaymentSum.toFixed(2));
    response.totalOverpaymentAmount = parseFloat(overPayment.toFixed(2));
    response.possibleTaxDeduction = parseFloat(
      totalPossibleDeduction.toFixed(2)
    );
    response.savingsDueMotherCapital = parseFloat(
      savingsDueMotherCapital.toFixed(2)
    );
    response.recommendedIncome = parseFloat(recommendedIncome.toFixed(2));
    response.mortgagePaymentSchedule = schedule;

    return response;
  }

  private calculateMaternityCapitalSavings(
    matCapitalAmount: Decimal,
    monthlyInterestRate: Decimal,
    loanMonthCount: Decimal
  ): Decimal {
    const annualRate = monthlyInterestRate.mul(12);
    const years = loanMonthCount.div(12);

    // Приблизительная экономия на процентах
    const savings = matCapitalAmount.mul(annualRate).mul(years).div(2); // Делим на 2, так как долг уменьшается со временем

    return savings;
  }

  /*
    
    P = S × r × (1 + r)^n / ((1 + r)^n - 1)
    Где:

    P — ежемесячный платеж
    S — сумма кредита (основной долг)
    r — месячная процентная ставка (годовая ставка / 12 / 100)
    n — общее количество месяцев (срок кредита)
    
    */
}
