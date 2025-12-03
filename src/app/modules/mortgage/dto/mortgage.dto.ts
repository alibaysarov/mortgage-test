import {
  IsNumber,
  IsEnum,
  IsBoolean,
  IsOptional,
  Min,
  Max,
  ValidateNested,
  IsEmpty,
  IsNotEmpty
} from 'class-validator';
import { Expose, Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

// Enum для типа недвижимости
export enum PropertyType {
  APARTMENT_IN_NEW_BUILDING = 'apartment_in_new_building',
  APARTMENT_IN_SECONDARY_BUILDING = 'apartment_in_secondary_building'
}

// DTO для запроса создания ипотечного профиля
export class CreateMortgageProfileDto {
  @ApiProperty({
    description: 'Стоимость недвижимости',
    example: 5000000,
    minimum: 0
  })
  @IsNumber()
  @IsNotEmpty()
  @Min(0)
  propertyPrice: number;

  @ApiProperty({
    description: 'Тип недвижимости',
    enum: PropertyType,
    example: PropertyType.APARTMENT_IN_NEW_BUILDING
  })
  @IsEnum(PropertyType)
  propertyType: PropertyType;

  @ApiProperty({
    description: 'Сумма первоначального взноса',
    example: 1000000,
    minimum: 0
  })
  @IsNumber()
  @Min(0)
  downPaymentAmount: number;

  @ApiPropertyOptional({
    description: 'Сумма материнского капитала',
    example: 500000,
    minimum: 0,
    required: false
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  matCapitalAmount?: number;

  @ApiProperty({
    description: 'Включен ли материнский капитал в расчет',
    example: true
  })
  @IsBoolean()
  matCapitalIncluded: boolean;

  @ApiProperty({
    description: 'Срок кредита в годах',
    example: 20,
    minimum: 1,
    maximum: 30
  })
  @IsNumber()
  @Min(1)
  @Max(30)
  loanTermYears: number;

  @ApiProperty({
    description: 'Процентная ставка',
    example: 12.5,
    minimum: 0,
    maximum: 100
  })
  @IsNumber()
  @Min(0)
  @Max(100)
  interestRate: number;
}

// DTO для одного ежемесячного платежа
export class MortgagePaymentDto {
  @ApiProperty({
    description: 'Общая сумма платежа',
    example: 45000
  })
  @IsNumber()
  totalPayment: number;

  @ApiProperty({
    description: 'Сумма погашения основного долга',
    example: 20000
  })
  @IsNumber()
  repaymentOfMortgageBody: number;

  @ApiProperty({
    description: 'Сумма погашения процентов',
    example: 25000
  })
  @IsNumber()
  repaymentOfMortgageInterest: number;

  @ApiProperty({
    description: 'Остаток задолженности по кредиту',
    example: 3500000
  })
  @IsNumber()
  mortgageBalance: number;
}

// DTO для ежемесячных платежей (месяц -> платеж)
export class MonthlyMortgagePaymentsDto {
  // @ApiProperty({
  //   description: 'Платежи по месяцам',
  //   type: 'object',
  //   additionalProperties: {
  //     type: 'object',
  //     $ref: '#/components/schemas/MortgagePaymentDto',
  //   },
  //   example: {
  //     'January 2024': {
  //       totalPayment: 45000,
  //       repaymentOfMortgageBody: 20000,
  //       repaymentOfMortgageInterest: 25000,
  //       mortgageBalance: 3500000,
  //     },
  //   },
  // })
  // monthlyPayment: MortgagePaymentDto
  [month: string]: MortgagePaymentDto;
}

// DTO для графика платежей (год -> месячные платежи)
export class MortgagePaymentScheduleDto {
  // @ApiProperty({
  //   description: 'График платежей по годам',
  //   type: 'object',
  //   additionalProperties: {
  //     type: 'object',
  //     $ref: '#/components/schemas/MonthlyMortgagePaymentsDto',
  //   },
  //   example: {
  //     '2024': {
  //       'January 2024': {
  //         totalPayment: 45000,
  //         repaymentOfMortgageBody: 20000,
  //         repaymentOfMortgageInterest: 25000,
  //         mortgageBalance: 3500000,
  //       },
  //     },
  //   },
  // })

  [year: string]: MonthlyMortgagePaymentsDto;
}

// DTO для ответа
export class MortgageProfileResponseDto {
  @ApiProperty({
    description: 'Ежемесячный платеж',
    example: 45000
  })
  @Expose()
  @IsNumber()
  monthlyPayment: number;

  @ApiProperty({
    description: 'Общая сумма выплат по кредиту',
    example: 10800000
  })
  @Expose()
  @IsNumber()
  totalPayment: number;

  @ApiProperty({
    description: 'Общая сумма переплаты',
    example: 3800000
  })
  @Expose()
  @IsNumber()
  totalOverpaymentAmount: number;

  @ApiProperty({
    description: 'Возможный налоговый вычет',
    example: 260000
  })
  @Expose()
  @IsNumber()
  possibleTaxDeduction: number;

  @ApiProperty({
    description: 'Экономия за счет материнского капитала',
    example: 500000
  })
  @IsNumber()
  savingsDueMotherCapital: number;

  @ApiProperty({
    description: 'Рекомендуемый доход',
    example: 90000
  })
  @IsNumber()
  recommendedIncome: number;

  @ApiProperty({
    description: 'График платежей по ипотеке',
    type: MortgagePaymentScheduleDto
  })
  @ValidateNested()
  @Type(() => MortgagePaymentScheduleDto)
  mortgagePaymentSchedule: MortgagePaymentScheduleDto;
}
