# SETUP GUIDE

## Supabase Configuration

1. **Create a Supabase Project**  
   - Sign in to [Supabase](https://supabase.io).  
   - Click on `New Project`.  
   - Enter your project details:  
     - Project Name: `your_project_name`  
     - Database Password: `your_secure_password`  
     - Choose the region closest to you.  
   - Click on `Create New Project`.

2. **Configure Database Settings**  
   - Navigate to the `Database` section on the left sidebar.  
   - Note the `API URL`, `anon` key, and `service_role` key from the `API` section.

3. **Create Database Tables**  
   - Go to the `Table Editor` from the sidebar.  
   - Click on `New Table` and create the necessary tables for your application.  

   **Example Table for Users**:
   - Table Name: `users`
   - Columns:  
     - `id`: UUID (primary key)
     - `email`: text, unique
     - `password`: text
     - `created_at`: timestamp, default: now()

   **Example Table for Posts**:
   - Table Name: `posts`
   - Columns:  
     - `id`: UUID (primary key)
     - `title`: text
     - `content`: text
     - `user_id`: UUID (foreign key referencing users)
     - `created_at`: timestamp, default: now()

   - Repeat for other necessary tables.

4. **Set Up Row Level Security (RLS)**  
   - Click on `Authentication` in the sidebar.  
   - After creating a table, enable Row Level Security (RLS) to secure your data access.
   - Define policies to control who can access and modify data in your tables.

## Connecting to Supabase in Your App

1. **Install the Supabase Client**  
   ```bash
   npm install @supabase/supabase-js
   ```
   
2. **Initialize Supabase Client**  
   ```javascript
   import { createClient } from '@supabase/supabase-js'
   
   const supabaseUrl = 'YOUR_SUPABASE_URL'
   const supabaseAnonKey = 'YOUR_SUPABASE_ANON_KEY'
   
   const supabase = createClient(supabaseUrl, supabaseAnonKey)
   ```

## Running Your Application

- Follow the instructions in your application’s README to run it locally. Ensure that you have set the environment variables for Supabase credentials correctly.  

For any issues or further assistance, refer to the [Supabase Documentation](https://supabase.io/docs).

---

_Date Created: 2026-03-13 07:59:14 UTC_