# Supabase Configuration

This directory contains Supabase-related configuration and database migrations for Edu Compass.

## Structure

- **migrations/**: Version-controlled SQL migration files for database schema
- **seeds/**: Synthetic seed data for development and testing
- **tests/**: Database and RLS policy tests
- **config.toml**: Supabase CLI configuration

## Database Setup (Phase 2)

Database initialization and schema creation will be implemented in Phase 2:
- PostgreSQL schema with profiles, roles, schools
- Row Level Security policies
- Authentication integration

## Notes

- Real student data must never be committed to this repository
- Only synthetic/test data should be used in development
- RLS policies are critical for security and must be thoroughly tested
- Migrations are version-controlled and reproducible
