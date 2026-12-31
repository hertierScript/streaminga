CREATE TYPE "public"."comment_status" AS ENUM('pending', 'approved', 'flagged');--> statement-breakpoint
CREATE TYPE "public"."subscription_status" AS ENUM('none', 'active', 'expired');--> statement-breakpoint
CREATE TYPE "public"."user_role" AS ENUM('user', 'admin');--> statement-breakpoint
CREATE TABLE "comments" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" integer,
	"movie_id" integer NOT NULL,
	"name" text NOT NULL,
	"message" text NOT NULL,
	"status" "comment_status" DEFAULT 'pending' NOT NULL,
	"parent_id" integer,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "heroes" (
	"id" serial PRIMARY KEY NOT NULL,
	"title" text NOT NULL,
	"overview" text,
	"poster_path" text,
	"genre" text,
	"release_year" smallint,
	"watch_now_url" text,
	"watch_trailer_url" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "izisobanuye_movies" (
	"id" serial PRIMARY KEY NOT NULL,
	"title" text NOT NULL,
	"poster_path" text,
	"poster_file_path" text,
	"rating" numeric(4, 2),
	"genres" jsonb,
	"release_year" smallint,
	"duration" integer,
	"trailer_url" text,
	"movie_file_path" text,
	"view_count" integer DEFAULT 0 NOT NULL,
	"is_deleted_for_users" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"description" text NOT NULL,
	"interpreter" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "movie_view_notifications" (
	"id" serial PRIMARY KEY NOT NULL,
	"movie_id" integer,
	"izisobanuye_movie_id" integer,
	"movie_title" text NOT NULL,
	"previous_view_count" integer NOT NULL,
	"new_view_count" integer NOT NULL,
	"ip_address" text,
	"user_agent" text,
	"metadata" jsonb,
	"watch_duration" integer,
	"is_read" boolean DEFAULT false NOT NULL,
	"read_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "one_movie" CHECK (num_nonnulls("movie_view_notifications"."movie_id", "movie_view_notifications"."izisobanuye_movie_id") = 1)
);
--> statement-breakpoint
CREATE TABLE "movies" (
	"id" serial PRIMARY KEY NOT NULL,
	"title" text NOT NULL,
	"poster_path" text,
	"poster_file_path" text,
	"rating" numeric(4, 2),
	"genres" jsonb,
	"release_year" smallint,
	"duration" integer,
	"trailer_url" text,
	"movie_file_path" text,
	"view_count" integer DEFAULT 0 NOT NULL,
	"is_deleted_for_users" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"tmdb_id" integer NOT NULL,
	"description" text,
	"interpreter" text,
	CONSTRAINT "movies_tmdb_id_unique" UNIQUE("tmdb_id")
);
--> statement-breakpoint
CREATE TABLE "password_reset_tokens" (
	"user_id" integer PRIMARY KEY NOT NULL,
	"token_hash" text NOT NULL,
	"expires_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE "sessions" (
	"token_hash" text PRIMARY KEY NOT NULL,
	"user_id" integer NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"email" text NOT NULL,
	"email_verified_at" timestamp with time zone,
	"password_hash" text NOT NULL,
	"role" "user_role" DEFAULT 'user' NOT NULL,
	"subscription_status" "subscription_status" DEFAULT 'none' NOT NULL,
	"subscription_start_date" timestamp with time zone,
	"subscription_expiry_date" timestamp with time zone,
	"two_factor_secret" text,
	"two_factor_recovery_codes" text,
	"two_factor_confirmed_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
ALTER TABLE "comments" ADD CONSTRAINT "comments_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "comments" ADD CONSTRAINT "comments_parent_id_comments_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."comments"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "movie_view_notifications" ADD CONSTRAINT "movie_view_notifications_movie_id_movies_id_fk" FOREIGN KEY ("movie_id") REFERENCES "public"."movies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "movie_view_notifications" ADD CONSTRAINT "notifications_izisobanuye_movie_fk" FOREIGN KEY ("izisobanuye_movie_id") REFERENCES "public"."izisobanuye_movies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "password_reset_tokens" ADD CONSTRAINT "password_reset_tokens_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "comments_movie_id_status_index" ON "comments" USING btree ("movie_id","status");--> statement-breakpoint
CREATE INDEX "comments_parent_id_index" ON "comments" USING btree ("parent_id");--> statement-breakpoint
CREATE INDEX "comments_created_at_index" ON "comments" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "izisobanuye_movies_title_index" ON "izisobanuye_movies" USING btree ("title");--> statement-breakpoint
CREATE INDEX "izisobanuye_movies_is_deleted_for_users_view_count_index" ON "izisobanuye_movies" USING btree ("is_deleted_for_users","view_count");--> statement-breakpoint
CREATE INDEX "movie_view_notifications_is_read_created_at_index" ON "movie_view_notifications" USING btree ("is_read","created_at");--> statement-breakpoint
CREATE INDEX "movies_title_index" ON "movies" USING btree ("title");--> statement-breakpoint
CREATE INDEX "movies_release_year_index" ON "movies" USING btree ("release_year");--> statement-breakpoint
CREATE INDEX "movies_is_deleted_for_users_view_count_index" ON "movies" USING btree ("is_deleted_for_users","view_count");--> statement-breakpoint
CREATE INDEX "sessions_user_id_index" ON "sessions" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "sessions_expires_at_index" ON "sessions" USING btree ("expires_at");