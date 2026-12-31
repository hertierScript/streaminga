import {
    boolean,
    check,
    foreignKey,
    index,
    integer,
    jsonb,
    numeric,
    pgEnum,
    pgTable,
    serial,
    smallint,
    text,
    timestamp,
    type AnyPgColumn,
} from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';

const time = (name: string) => timestamp(name, { withTimezone: true });
const timestamps = {
    createdAt: time('created_at').notNull().defaultNow(),
    updatedAt: time('updated_at')
        .notNull()
        .defaultNow()
        .$onUpdate(() => new Date()),
};

export const userRole = pgEnum('user_role', ['user', 'admin']);
export const subscriptionStatus = pgEnum('subscription_status', ['none', 'active', 'expired']);
export const commentStatus = pgEnum('comment_status', ['pending', 'approved', 'flagged']);

export const users = pgTable('users', {
    id: serial('id').primaryKey(),
    name: text('name').notNull(),
    // Store lower-cased; validation does this before insert.
    email: text('email').notNull().unique(),
    emailVerifiedAt: time('email_verified_at'),
    passwordHash: text('password_hash').notNull(),
    role: userRole('role').notNull().default('user'),
    subscriptionStatus: subscriptionStatus('subscription_status').notNull().default('none'),
    subscriptionStartDate: time('subscription_start_date'),
    subscriptionExpiryDate: time('subscription_expiry_date'),
    twoFactorSecret: text('two_factor_secret'),
    twoFactorRecoveryCodes: text('two_factor_recovery_codes'),
    twoFactorConfirmedAt: time('two_factor_confirmed_at'),
    ...timestamps,
});

export const sessions = pgTable(
    'sessions',
    {
        // Hash of the cookie token, never the token itself.
        tokenHash: text('token_hash').primaryKey(),
        userId: integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
        expiresAt: time('expires_at').notNull(),
        createdAt: time('created_at').notNull().defaultNow(),
    },
    (t) => [index().on(t.userId), index().on(t.expiresAt)],
);

export const passwordResetTokens = pgTable('password_reset_tokens', {
    userId: integer('user_id').primaryKey().references(() => users.id, { onDelete: 'cascade' }),
    tokenHash: text('token_hash').notNull(),
    expiresAt: time('expires_at').notNull(),
});

const movieColumns = () => ({
    id: serial('id').primaryKey(),
    title: text('title').notNull(),
    posterPath: text('poster_path'),
    posterFilePath: text('poster_file_path'),
    // (4,2) so that a rating of 10.00 fits.
    rating: numeric('rating', { precision: 4, scale: 2, mode: 'number' }),
    genres: jsonb('genres').$type<string[]>(),
    releaseYear: smallint('release_year'),
    duration: integer('duration'),
    trailerUrl: text('trailer_url'),
    movieFilePath: text('movie_file_path'),
    viewCount: integer('view_count').notNull().default(0),
    isDeletedForUsers: boolean('is_deleted_for_users').notNull().default(false),
    ...timestamps,
});

export const movies = pgTable(
    'movies',
    {
        ...movieColumns(),
        tmdbId: integer('tmdb_id').notNull().unique(),
        description: text('description'),
        interpreter: text('interpreter'),
    },
    (t) => [index().on(t.title), index().on(t.releaseYear), index().on(t.isDeletedForUsers, t.viewCount)],
);

export const izisobanuyeMovies = pgTable(
    'izisobanuye_movies',
    {
        ...movieColumns(),
        description: text('description').notNull(),
        interpreter: text('interpreter').notNull(),
    },
    (t) => [index().on(t.title), index().on(t.isDeletedForUsers, t.viewCount)],
);

export const comments = pgTable(
    'comments',
    {
        id: serial('id').primaryKey(),
        userId: integer('user_id').references(() => users.id, { onDelete: 'cascade' }),
        // TMDB or local id, as in Laravel. Stage 4 settles which, so no foreign key yet.
        movieId: integer('movie_id').notNull(),
        name: text('name').notNull(),
        message: text('message').notNull(),
        status: commentStatus('status').notNull().default('pending'),
        parentId: integer('parent_id').references((): AnyPgColumn => comments.id, { onDelete: 'cascade' }),
        ...timestamps,
    },
    (t) => [index().on(t.movieId, t.status), index().on(t.parentId), index().on(t.createdAt)],
);

export const movieViewNotifications = pgTable(
    'movie_view_notifications',
    {
        id: serial('id').primaryKey(),
        // Exactly one of the two movie ids is set (see the check below).
        movieId: integer('movie_id').references(() => movies.id, { onDelete: 'cascade' }),
        izisobanuyeMovieId: integer('izisobanuye_movie_id'),
        movieTitle: text('movie_title').notNull(),
        previousViewCount: integer('previous_view_count').notNull(),
        newViewCount: integer('new_view_count').notNull(),
        ipAddress: text('ip_address'),
        userAgent: text('user_agent'),
        metadata: jsonb('metadata').$type<Record<string, unknown>>(),
        watchDuration: integer('watch_duration'),
        isRead: boolean('is_read').notNull().default(false),
        readAt: time('read_at'),
        ...timestamps,
    },
    (t) => [
        index().on(t.isRead, t.createdAt),
        // Named by hand: the generated name is longer than PostgreSQL allows.
        foreignKey({
            name: 'notifications_izisobanuye_movie_fk',
            columns: [t.izisobanuyeMovieId],
            foreignColumns: [izisobanuyeMovies.id],
        }).onDelete('cascade'),
        check('one_movie', sql`num_nonnulls(${t.movieId}, ${t.izisobanuyeMovieId}) = 1`),
    ],
);

export const heroes = pgTable('heroes', {
    id: serial('id').primaryKey(),
    title: text('title').notNull(),
    overview: text('overview'),
    posterPath: text('poster_path'),
    genre: text('genre'),
    releaseYear: smallint('release_year'),
    watchNowUrl: text('watch_now_url'),
    watchTrailerUrl: text('watch_trailer_url'),
    ...timestamps,
});
