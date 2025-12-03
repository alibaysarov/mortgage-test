import { Body, Controller, Get, Injectable, Post, Req } from '@nestjs/common';
import { CreateMortgageProfileDto } from './dto/mortgage.dto';
import { MortgageService } from './mortgage.service';
import { AdminJwtAuth } from 'src/app/decorators/admin-jwt-auth.decorator';
import type { Request } from 'express';
import { User } from '../user/users.decorator';

@Controller('mortgage')
@AdminJwtAuth()
export class MortgageController {
  constructor(private readonly mortgageService: MortgageService) {}

  @Get()
  public get() {
    return '123';
  }

  @Post()
  public create(
    @User('id') userId: string,
    @Body() body: CreateMortgageProfileDto
  ) {
    const response = this.mortgageService.calculate(body, userId);
    return response;
  }
}
