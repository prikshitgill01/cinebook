import { createSlice, createSelector } from '@reduxjs/toolkit';

const IDS_STORAGE_KEY = 'cinebook_favourites';
const ENTITIES_STORAGE_KEY = 'cinebook_favourite_movies';

const getStorageItem = (key, fallback) => {
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      const saved = window.localStorage.getItem(key);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(`Error reading ${key} from localStorage:`, e);
    }
  }
  return fallback;
};

const setStorageItem = (key, value) => {
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      console.error(`Error writing ${key} to localStorage:`, e);
    }
  }
};

const extractMoviePayload = (payload) => {
  if (payload && typeof payload === 'object') {
    return {
      movieId: Number(payload.id),
      movieData: { ...payload, id: Number(payload.id) },
    };
  }
  return {
    movieId: Number(payload),
    movieData: null,
  };
};

const persistFavourites = (state) => {
  setStorageItem(IDS_STORAGE_KEY, state.favouriteIds);
  setStorageItem(ENTITIES_STORAGE_KEY, state.favouriteEntities);
};

const initialState = {
  favouriteIds: getStorageItem(IDS_STORAGE_KEY, []),
  favouriteEntities: getStorageItem(ENTITIES_STORAGE_KEY, {}),
};

export const favouritesSlice = createSlice({
  name: 'favourites',
  initialState,
  reducers: {
    // Toggle favourite status: accepts either movieId or full movie object
    toggleFavourite: (state, action) => {
      const { movieId, movieData } = extractMoviePayload(action.payload);
      if (!movieId || Number.isNaN(movieId)) return;

      const index = state.favouriteIds.indexOf(movieId);
      if (index >= 0) {
        state.favouriteIds.splice(index, 1);
        delete state.favouriteEntities[movieId];
      } else {
        state.favouriteIds.push(movieId);
        if (movieData) {
          state.favouriteEntities[movieId] = movieData;
        }
      }
      persistFavourites(state);
    },
    addFavourite: (state, action) => {
      const { movieId, movieData } = extractMoviePayload(action.payload);
      if (!movieId || Number.isNaN(movieId)) return;

      if (!state.favouriteIds.includes(movieId)) {
        state.favouriteIds.push(movieId);
      }
      if (movieData) {
        state.favouriteEntities[movieId] = movieData;
      }
      persistFavourites(state);
    },
    removeFavourite: (state, action) => {
      const { movieId } = extractMoviePayload(action.payload);
      state.favouriteIds = state.favouriteIds.filter((id) => id !== movieId);
      delete state.favouriteEntities[movieId];
      persistFavourites(state);
    },
    cacheFavouriteMovie: (state, action) => {
      const movie = action.payload;
      if (movie?.id && state.favouriteIds.includes(Number(movie.id))) {
        state.favouriteEntities[Number(movie.id)] = { ...movie, id: Number(movie.id) };
        setStorageItem(ENTITIES_STORAGE_KEY, state.favouriteEntities);
      }
    },
    clearFavourites: (state) => {
      state.favouriteIds = [];
      state.favouriteEntities = {};
      persistFavourites(state);
    },
  },
});

export const {
  toggleFavourite,
  addFavourite,
  removeFavourite,
  cacheFavouriteMovie,
  clearFavourites,
} = favouritesSlice.actions;

// Selectors
export const selectFavouriteIds = (state) => state.favourites.favouriteIds;
export const selectFavouriteEntities = (state) => state.favourites.favouriteEntities;
export const selectFavouriteMovies = createSelector(
  [selectFavouriteIds, selectFavouriteEntities],
  (ids, entities) => ids.map((id) => entities[id]).filter(Boolean)
);
export const selectIsFavourite = (state, movieId) =>
  state.favourites.favouriteIds.includes(Number(movieId));

export default favouritesSlice.reducer;
