import { render } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { MemoryRouter } from 'react-router-dom';
import bookingReducer from '../store/bookingSlice';
import favouritesReducer from '../store/favouritesSlice';
import { AuthProvider } from '../context/AuthProvider';
import { BookingProvider } from '../context/BookingProvider';

export function createTestStore(preloadedState) {
  return configureStore({
    reducer: {
      bookings: bookingReducer,
      favourites: favouritesReducer,
    },
    preloadedState,
  });
}

export function renderWithProviders(
  ui,
  {
    route = '/',
    initialUser = null,
    preloadedState,
    store = createTestStore(preloadedState),
  } = {}
) {
  function Wrapper({ children }) {
    return (
      <Provider store={store}>
        <AuthProvider initialUser={initialUser}>
          <BookingProvider>
            <MemoryRouter initialEntries={[route]}>{children}</MemoryRouter>
          </BookingProvider>
        </AuthProvider>
      </Provider>
    );
  }

  return {
    store,
    ...render(ui, { wrapper: Wrapper }),
  };
}

// Reusable raw TMDB mock payloads
export const MOCK_TMDB_MOVIES = [
  {
    id: 157336,
    title: 'Interstellar',
    poster_path: '/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg',
    backdrop_path: '/rAiYTPIHVik70II0wfda00ISTyw.jpg',
    genre_ids: [878, 18],
    vote_average: 8.7,
    vote_count: 34000,
    original_language: 'en',
    release_date: '2014-11-05',
    overview: 'A team of explorers travel through a wormhole in space.',
  },
  {
    id: 27205,
    title: 'Inception',
    poster_path: '/oYuLEt3zVCKq57qu2F8dT7NIa6f.jpg',
    backdrop_path: '/s3TBrRGB1iav7gFOCNx3H31MoES.jpg',
    genre_ids: [28, 878],
    vote_average: 8.4,
    vote_count: 35000,
    original_language: 'en',
    release_date: '2010-07-15',
    overview: 'A thief steals corporate secrets using dream-sharing technology.',
  },
  {
    id: 155,
    title: 'The Dark Knight',
    poster_path: '/qJ2tW6WMUDux911r6m7haRef0WH.jpg',
    backdrop_path: '/dqK9Hag1054tghRQSqLSfrkvQnA.jpg',
    genre_ids: [28, 80, 18],
    vote_average: 9.0,
    vote_count: 32000,
    original_language: 'en',
    release_date: '2008-07-16',
    overview: 'Batman faces the Joker in Gotham City.',
  },
];

export const MOCK_TMDB_DETAILS = {
  157336: {
    id: 157336,
    title: 'Interstellar',
    tagline: 'Mankind was born on Earth. It was never meant to die here.',
    poster_path: '/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg',
    backdrop_path: '/rAiYTPIHVik70II0wfda00ISTyw.jpg',
    genres: [
      { id: 878, name: 'Sci-Fi' },
      { id: 18, name: 'Drama' },
    ],
    vote_average: 8.7,
    vote_count: 34000,
    original_language: 'en',
    release_date: '2014-11-05',
    runtime: 169,
    overview: 'A team of explorers travel through a wormhole in space.',
    credits: {
      crew: [{ job: 'Director', name: 'Christopher Nolan' }],
      cast: [
        { name: 'Matthew McConaughey' },
        { name: 'Anne Hathaway' },
        { name: 'Jessica Chastain' },
      ],
    },
    recommendations: {
      results: [MOCK_TMDB_MOVIES[1]],
    },
  },
  27205: {
    id: 27205,
    title: 'Inception',
    tagline: 'Your mind is the scene of the crime.',
    poster_path: '/oYuLEt3zVCKq57qu2F8dT7NIa6f.jpg',
    backdrop_path: '/s3TBrRGB1iav7gFOCNx3H31MoES.jpg',
    genres: [
      { id: 28, name: 'Action' },
      { id: 878, name: 'Sci-Fi' },
    ],
    vote_average: 8.4,
    vote_count: 35000,
    original_language: 'en',
    release_date: '2010-07-15',
    runtime: 148,
    overview: 'A thief steals corporate secrets using dream-sharing technology.',
    credits: {
      crew: [{ job: 'Director', name: 'Christopher Nolan' }],
      cast: [{ name: 'Leonardo DiCaprio' }, { name: 'Joseph Gordon-Levitt' }],
    },
    recommendations: {
      results: [MOCK_TMDB_MOVIES[0]],
    },
  },
};
