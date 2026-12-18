import { describe, it, expect } from 'vitest';
import favouritesReducer, {
  toggleFavourite,
  addFavourite,
  removeFavourite,
  clearFavourites,
  selectFavouriteIds,
  selectFavouriteMovies,
  selectIsFavourite,
} from '../../store/favouritesSlice';

describe('favouritesSlice reducers and selectors', () => {
  it('toggles favourites by movie object or numeric ID and persists metadata', () => {
    let sliceState = favouritesReducer(undefined, clearFavourites());
    const movie = { id: 157336, title: 'Interstellar', genre: 'Sci-Fi' };

    sliceState = favouritesReducer(sliceState, toggleFavourite(movie));
    let root = { favourites: sliceState };

    expect(selectFavouriteIds(root)).toEqual([157336]);
    expect(selectIsFavourite(root, 157336)).toBe(true);
    expect(selectFavouriteMovies(root)).toHaveLength(1);

    sliceState = favouritesReducer(sliceState, toggleFavourite(157336));
    root = { favourites: sliceState };

    expect(selectFavouriteIds(root)).toEqual([]);
    expect(selectIsFavourite(root, 157336)).toBe(false);
    expect(selectFavouriteMovies(root)).toHaveLength(0);
  });

  it('supports explicit addFavourite, removeFavourite, and duplicate prevention', () => {
    let sliceState = favouritesReducer(undefined, clearFavourites());
    sliceState = favouritesReducer(sliceState, addFavourite({ id: 27205, title: 'Inception' }));
    sliceState = favouritesReducer(sliceState, addFavourite(27205));

    expect(sliceState.favouriteIds).toEqual([27205]);

    sliceState = favouritesReducer(sliceState, removeFavourite(27205));
    expect(sliceState.favouriteIds).toEqual([]);
  });
});
