import { IsNotEmpty, IsString } from 'class-validator';

export class GetBalanceDto {
  @IsString()
  @IsNotEmpty()
  employeeId: string;

  @IsString()
  @IsNotEmpty()
  locationId: string;
}
