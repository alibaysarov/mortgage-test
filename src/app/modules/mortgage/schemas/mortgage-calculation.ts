import {
  mysqlTable,
  int,
  varchar,
  decimal,
  boolean,
  text,
  char
} from 'drizzle-orm/mysql-core';
import { InferInsertModel, InferSelectModel } from 'drizzle-orm';
import { users } from '../../user/schemas/users';
import { mortgageProfiles } from './mortgage-profile';

export const mortgageCalculations = mysqlTable('MortgageCalculations', {
  id: char('id', { length: 36 }).primaryKey(),
  userId: varchar('userId', { length: 255 })
    .notNull()
    .references(() => users.tgId),
  mortgageProfileId: char('mortgageProfileId', { length: 36 })
    .notNull()
    .references(() => mortgageProfiles.id),
  monthlyPayment: decimal('monthlyPayment', {
    precision: 15,
    scale: 2
  }).notNull(),
  totalPayment: decimal('totalPayment', { precision: 15, scale: 2 }).notNull(),
  totalOverpaymentAmount: decimal('totalOverpaymentAmount', {
    precision: 15,
    scale: 2
  }).notNull(),
  possibleTaxDeduction: decimal('possibleTaxDeduction', {
    precision: 15,
    scale: 2
  }).notNull(),
  savingsDueMotherCapital: decimal('savingsDueMotherCapital', {
    precision: 15,
    scale: 2
  }).notNull(),
  recommendedIncome: decimal('recommendedIncome', {
    precision: 15,
    scale: 2
  }).notNull(),
  paymentSchedule: text('paymentSchedule').notNull() // json type MortgagePaymentSchedule
});

export type MortgageCalculation = InferSelectModel<typeof mortgageCalculations>;
export type NewMortgageCalculation = InferInsertModel<
  typeof mortgageCalculations
>;
