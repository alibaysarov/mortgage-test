import { Module } from '@nestjs/common';
import { MortgageService } from './mortgage.service';
import { MortgageController } from './mortgage.controller';
import { MortgageHelper } from './helpers/mortgage.helper';
import { UsersService } from '../user/users.service';
import { AccountService } from '../account/account.service';

@Module({
  providers: [MortgageService, MortgageHelper, UsersService, AccountService],
  controllers: [MortgageController],
  exports: [MortgageService, MortgageHelper]
})
export class MortgageModule {}
