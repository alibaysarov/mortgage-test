// src/modules/mortgage/helpers/mortgage.helper.ts
import { Injectable } from '@nestjs/common';
import { Decimal } from 'decimal.js/decimal';
import {
  MonthlyMortgagePaymentsDto,
  MortgagePaymentDto,
  MortgagePaymentScheduleDto
} from '../dto/mortgage.dto';
@Injectable()
export class MortgageHelper {

  public getPaymentSchedule(
    loanAmount: Decimal,
    monthlyPayment: Decimal,
    monthlyInterestRate: Decimal,
    monthCount: number,
    startDate: Date = new Date()
  ): MortgagePaymentScheduleDto {
    const schedule = new MortgagePaymentScheduleDto();
    let remainingBalance = new Decimal(loanAmount);

    const currentDate = new Date(startDate);

    for (let month = 1; month <= monthCount; month++) {
      // Проценты за месяц
      const interestPayment = remainingBalance.mul(monthlyInterestRate);

      // Основной долг за месяц
      const principalPayment = monthlyPayment.sub(interestPayment);

      // Остаток долга на конец месяца
      remainingBalance = remainingBalance.sub(principalPayment);

      // Корректировка для последнего платежа (из-за округления)
      const actualMonthlyPayment =
        month === monthCount
          ? principalPayment.add(interestPayment)
          : monthlyPayment;

      // Формирование ключей для года и месяца
      const year = currentDate.getFullYear().toString();
      const monthName = currentDate.toLocaleString('en-US', {
        month: 'long',
        year: 'numeric'
      });

      // Создание объекта платежа
      const payment = new MortgagePaymentDto();
      payment.totalPayment = parseFloat(actualMonthlyPayment.toFixed(2));
      payment.repaymentOfMortgageBody = parseFloat(principalPayment.toFixed(2));
      payment.repaymentOfMortgageInterest = parseFloat(
        interestPayment.toFixed(2)
      );
      payment.mortgageBalance = parseFloat(remainingBalance.toFixed(2));

      // Инициализация года, если его еще нет
      if (!schedule[year]) {
        schedule[year] = new MonthlyMortgagePaymentsDto();
      }

      // Добавление платежа в график
      schedule[year][monthName] = payment;

      // Переход к следующему месяцу
      currentDate.setMonth(currentDate.getMonth() + 1);
    }

    return schedule;
  }

  public getTaxDeduction(moneyAmount: Decimal, maxDeduction: Decimal): Decimal {
    if (moneyAmount.equals(0)) {
      return new Decimal(0);
    }
    if (maxDeduction.lessThanOrEqualTo(moneyAmount)) {
      const result = maxDeduction.div(100).mul(13);
      return result;
    }
    const result = new Decimal(moneyAmount);
    return result.div(100).mul(13);
  }

  public getOverPayment(totalPaymentSum: Decimal, loanAmount: Decimal) {
    return totalPaymentSum.sub(loanAmount);
  }

  public getMonthlyInterestRate(monthlyInterestRate: Decimal): Decimal {
    return monthlyInterestRate.div(12).div(100);
  }

  public getTotalPaymentSum(
    monthlyPayment: Decimal,
    monthCount: Decimal
  ): Decimal {
    return monthlyPayment.mul(monthCount);
  }

  public getMonthlyPayment(
    creditSum: Decimal,
    monthlyInterestRate: Decimal,
    monthCount: Decimal
  ): Decimal {
    // Проверка на нулевую ставку (беспроцентный кредит)
    if (monthlyInterestRate.isZero()) {
      return creditSum.div(monthCount);
    }

    // P = S × r × (1 + r)^n / ((1 + r)^n - 1)
    const rate = new Decimal(monthlyInterestRate);
    const onePlusRate = rate.plus(1);

    const power = onePlusRate.pow(monthCount);

    const numerator = creditSum.mul(rate).mul(power);

    const denominator = power.minus(1);

    // Итоговый платеж
    const payment = numerator.div(denominator);

    return payment;
  }
}
