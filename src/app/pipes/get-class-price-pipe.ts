import { Pipe, PipeTransform } from '@angular/core';
import { FlightClass } from 'src/app/interfaces/flight';
@Pipe({
  name: 'getClassPrice'
})
export class GetClassPricePipe implements PipeTransform {

  transform(classes: FlightClass[], classType: string): number {
    const found = classes.find(c => c.type === classType);
    return found ? found.price : 0;

  }
}  
