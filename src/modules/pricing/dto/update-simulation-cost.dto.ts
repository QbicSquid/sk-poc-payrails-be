import { IsNumber, IsPositive } from 'class-validator';

export class UpdateSimulationCostDto {
  @IsNumber()
  @IsPositive()
  costPerAttempt: number;
}

