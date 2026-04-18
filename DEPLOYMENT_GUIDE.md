# ElectroMart Deployment Guide

This guide details the steps to deploy the ElectroMart e-commerce application. The application consists of a Next.js frontend and a .NET Core backend.

## Prerequisites
- A GitHub account.
- Hosting provider accounts (e.g., Vercel for frontend, Azure/AWS/Render for backend).
- A domain name (optional).

---

## Step 1: Deploying the Database (Optional but Recommended)
By default, the backend uses a local SQLite database (`ElectroMart.db`). For production, it is highly recommended to migrate to a more robust database like PostgreSQL or SQL Server.

1. **Provision a Database:** Create a PostgreSQL/SQL Server instance on a cloud provider (e.g., Supabase, Azure SQL, AWS RDS, Neon).
2. **Update Connection String:** 
   In your `appsettings.Production.json` or through environment variables in your hosting provider, update the `DefaultConnection` to point to your new database.
3. **Apply Migrations:**
   Ensure your hosting platform runs `dotnet ef database update` during the build/deploy step, or apply migrations manually from your local machine targeting the production database.

---

## Step 2: Deploying the .NET Backend
You can deploy your .NET backend to several providers such as Azure App Service, AWS Elastic Beanstalk, or Render. Here is a general approach using **Azure App Service**:

1. **Create an Azure App Service:**
   - Go to the Azure Portal and create a new Web App.
   - Choose **.NET 8** (or the version you are using) as the runtime stack.
   - Select your preferred region.
2. **Configure Environment Variables:**
   - Go to `Settings` -> `Configuration` in your Web App.
   - Add necessary environment variables, such as:
     - `Jwt__Key`, `Jwt__Issuer`, `Jwt__Audience`
     - `ConnectionStrings__DefaultConnection` (if using an external DB)
     - `Razorpay__KeyId`, `Razorpay__KeySecret`
3. **Deployment from GitHub:**
   - Go to `Deployment Center`.
   - Select **GitHub** as the source.
   - Choose your repository, branch (`main`), and target the `ElectroMart.API` folder. (You may need to configure a GitHub Actions workflow that targets the `.sln` or `.csproj`).
   - Azure will automatically set up GitHub Actions to build and deploy your API on every push.
4. **Get the API URL:** Once deployed, note the API URL (e.g., `https://electromart-api.azurewebsites.net`).

---

## Step 3: Deploying the Next.js Frontend
Vercel is the easiest platform for deploying Next.js applications.

1. **Sign up / Log in to Vercel:** Go to [vercel.com](https://vercel.com) and log in with your GitHub account.
2. **Import Project:** Click "Add New..." -> "Project".
3. **Select Repository:** Choose your `ElectroMart` GitHub repository.
4. **Configure the Project:**
   - **Framework Preset:** Next.js
   - **Root Directory:** Select the `frontend` folder.
   - **Environment Variables:** Add the production environment variables required by your application. Typically:
     - `NEXT_PUBLIC_API_URL` (Set this to your backend API URL, e.g., `https://electromart-api.azurewebsites.net/api`)
     - `NEXTAUTH_URL` (The deployment URL from Vercel)
     - `NEXTAUTH_SECRET` (A secure random string)
     - `NEXT_PUBLIC_RAZORPAY_KEY_ID`
5. **Deploy:** Click "Deploy". Vercel will build and deploy your frontend.
6. **Assign Domain (Optional):** Once deployed, you can assign a custom domain in the project settings on Vercel.

---

## Step 4: Finalizing Configuration
- **CORS:** Ensure your backend `.NET` CORS policies allow requests from your frontend Vercel URL. Check `Program.cs` in `ElectroMart.API`.
- **Callback URLs:** Update any third-party providers (like OAuth providers in NextAuth, Razorpay Webhooks) with your new production URLs.
