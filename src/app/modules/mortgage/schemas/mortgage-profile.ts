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

export const mortgageProfiles = mysqlTable('MortgageProfiles', {
  id: char('id', { length: 36 }).primaryKey(),
  userId: varchar('userId', { length: 255 })
    .notNull()
    .references(() => users.tgId),
  propertyPrice: decimal('propertyPrice', {
    precision: 15,
    scale: 2
  }).notNull(),
  propertyType: varchar('propertyType', { length: 100 }).notNull(), // apartment_in_new_building, apartment_in_secondary_building, house, house_with_land_plot, land_plot, other
  downPaymentAmount: decimal('downPaymentAmount', {
    precision: 15,
    scale: 2
  }).notNull(),
  matCapitalAmount: decimal('matCapitalAmount', { precision: 15, scale: 2 }),
  matCapitalIncluded: boolean('matCapitalIncluded').notNull(),
  loanTermYears: int('loanTermYears').notNull(),
  interestRate: decimal('interestRate', { precision: 5, scale: 2 }).notNull()
});

export type MortgageProfile = InferSelectModel<typeof mortgageProfiles>;
export type NewMortgageProfile = InferInsertModel<typeof mortgageProfiles>;
