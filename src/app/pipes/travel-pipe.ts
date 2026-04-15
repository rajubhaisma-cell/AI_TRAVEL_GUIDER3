import { Pipe, PipeTransform } from '@angular/core';
import { PlaceItem } from '../tab3/travel-planner/travel-planner.page';

/**
 * Filters a PlaceItem[] to only those matching a given timeOfDay.
 * Usage in template: activePlaces | byTimeOfDayFilter:'morning'
 */
@Pipe({ name: 'byTimeOfDayFilter', standalone: true, pure: false })
export class ByTimeOfDayFilterPipe implements PipeTransform {
  transform(places: PlaceItem[], timeOfDay: string): PlaceItem[] {
    if (!places) return [];
    return places.filter(p => p.timeOfDay === timeOfDay);
  }
}

/**
 * Joins selected place names into a readable string.
 * Usage: selectedPlaces | placeNames
 */
@Pipe({ name: 'placeNames', standalone: true, pure: false })
export class PlaceNamesPipe implements PipeTransform {
  transform(places: PlaceItem[]): string {
    if (!places?.length) return '—';
    if (places.length <= 2) return places.map(p => p.name).join(', ');
    return `${places[0].name}, ${places[1].name} +${places.length - 2} more`;
  }
}