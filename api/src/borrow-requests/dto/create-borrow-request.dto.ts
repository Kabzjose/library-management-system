import { ArrayMinSize, IsArray, IsInt, Min } from 'class-validator';

export class CreateBorrowRequestDto {
  @IsArray()
  @ArrayMinSize(1)
  @IsInt({ each: true })
  @Min(1, { each: true })
  bookIds!: number[];
}
