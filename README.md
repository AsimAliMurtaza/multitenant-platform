# Multi-Tenant Platform

> Production-oriented multi-tenant web platform architecture built around a shared application and domain-based tenant resolution.

This project explores the architecture required to serve **multiple customer websites from a shared application codebase** while keeping tenant-specific configuration, branding, content, and behavior isolated.

The platform is designed around a central application that identifies the current tenant from the incoming hostname and dynamically renders the appropriate customer experience.

---

## Overview

A traditional application often serves a single website:

```text
example.com
     │
     ▼
   App
```

A multi-tenant platform allows the same application to serve multiple customers:

```text
customer1.example.com ──┐
                         │
customer2.example.com ──┼──► Shared Application
                         │
customer3.example.com ──┘
```

Each tenant can have its own:

* Domain or subdomain
* Branding
* Logo
* Images
* Colors
* Content
* Forms
* Configuration
* Future tenant-specific features

The underlying application remains shared.

This approach provides a foundation for building SaaS platforms where new customer websites can be provisioned without creating a separate application deployment for every customer.

---

## Goals

The primary goals of this project are:

* Build a shared multi-tenant application
* Resolve tenants dynamically from request hostnames
* Keep tenant configuration centralized
* Support customer-specific branding
* Provide a scalable foundation for additional tenant features
* Separate platform-level functionality from tenant-level functionality
* Keep the architecture suitable for future web and mobile clients

---

## Core Concept

The most important part of the architecture is **tenant resolution**.

When a request reaches the application, the hostname is used to determine which tenant the request belongs to.

For example:

```text
customer1.example.com
        │
        ▼
   Extract hostname
        │
        ▼
   Resolve tenant
        │
        ▼
   Find tenant record
        │
        ▼
 Load tenant configuration
        │
        ▼
 Render customer website
```

Another tenant can use:

```text
customer2.example.com
```

while still using the same application codebase.

---

## Architecture

```text
                         Internet
                            │
                            ▼
                  ┌───────────────────┐
                  │   Customer Domain │
                  │ customer1.example│
                  └─────────┬─────────┘
                            │
                            ▼
                  ┌───────────────────┐
                  │   Next.js App     │
                  │                   │
                  │ Tenant Resolver   │
                  └─────────┬─────────┘
                            │
                            ▼
                  ┌───────────────────┐
                  │   Tenant Lookup   │
                  │                   │
                  │ hostname → tenant │
                  └─────────┬─────────┘
                            │
                            ▼
                  ┌───────────────────┐
                  │     MongoDB       │
                  │                   │
                  │ Tenant Config     │
                  │ Branding          │
                  │ Content           │
                  │ Settings          │
                  └─────────┬─────────┘
                            │
                            ▼
                  ┌───────────────────┐
                  │ Tenant Experience │
                  │                   │
                  │ Logo              │
                  │ Colors            │
                  │ Images            │
                  │ Content           │
                  │ Forms             │
                  └───────────────────┘
```

---

## Tenant Resolution

Tenant resolution is the central mechanism of the platform.

A simplified flow looks like:

```text
Request
   │
   ▼
Hostname
   │
   ├── example.com
   │       │
   │       ▼
   │   Master Platform
   │
   ├── customer1.example.com
   │       │
   │       ▼
   │   Tenant: customer1
   │
   └── customer2.example.com
           │
           ▼
       Tenant: customer2
```

The application can therefore distinguish between:

### Root / Master Domain

```text
example.com
```

Used for platform-level functionality.

### Tenant Domain

```text
customer1.example.com
```

Used for the customer-facing website.

This separation allows the same application to support both the platform itself and individual tenant experiences.

---

## Tenant Data Model

A tenant can be represented by a central configuration record.

A simplified conceptual model:

```text
Tenant
│
├── id
├── name
├── slug
├── domain
├── logo
├── image
├── primaryColor
├── secondaryColor
├── content
├── formConfiguration
└── settings
```

The exact schema can evolve as additional tenant capabilities are introduced.

The important principle is that tenant-specific configuration is stored as data rather than duplicated across separate applications.

---

## Multi-Tenant Request Lifecycle

A typical request follows this lifecycle:

```text
1. Browser requests tenant domain
              │
              ▼
2. Application receives hostname
              │
              ▼
3. Tenant resolver extracts domain
              │
              ▼
4. Tenant is looked up in database
              │
              ▼
5. Tenant configuration is loaded
              │
              ▼
6. Application renders tenant-specific UI
              │
              ▼
7. Tenant sees its own website
```

This allows tenant websites to share the same application while remaining individually configurable.

---

## Master Platform

The root domain represents the master platform.

For example:

```text
example.com
```

The master platform can eventually provide administrative functionality such as:

* Tenant management
* Customer provisioning
* Tenant configuration
* Branding management
* Domain management
* User management
* Platform settings
* Analytics
* Subscription management

This creates a distinction between:

```text
Platform
    │
    ├── Tenant A
    ├── Tenant B
    ├── Tenant C
    └── Tenant D
```

---

## Tenant Experience

Each tenant can have a customized presentation while sharing the same underlying application.

For example:

```text
Tenant A

Logo: Company A
Primary Color: Blue
Hero Image: image-a.jpg
Content: Company A content
```

while:

```text
Tenant B

Logo: Company B
Primary Color: Green
Hero Image: image-b.jpg
Content: Company B content
```

Both are rendered through the same application.

---

## Technology Stack

### Frontend

* Next.js
* React
* TypeScript

### Backend

* Express.js
* Node.js

### Database

* MongoDB

### Architecture

* Shared application codebase
* Hostname-based tenant resolution
* Domain-driven tenant identification
* Centralized tenant configuration

### Development

* Git
* npm
* Local hostname/domain testing

---

## Why a Shared Codebase?

A shared codebase provides several advantages.

### Centralized Development

New features can be developed once and made available to all tenants.

### Consistent Architecture

All tenants use the same underlying application architecture.

### Easier Maintenance

Bug fixes and improvements can be deployed centrally.

### Tenant Customization

Customer-specific configuration can be stored as data rather than implemented as separate codebases.

### Scalability

New tenants can potentially be provisioned without creating an entirely new application.

---

## Separation of Platform and Tenant Concerns

The architecture distinguishes between platform-level functionality and tenant-level functionality.

```text
                    Platform
                       │
          ┌────────────┴────────────┐
          │                         │
    Platform Data              Tenant Data
          │                         │
          ▼                         ▼
 Tenant Management         Tenant Configuration
 Domain Management         Branding
 User Management           Content
 Platform Settings         Customer Features
```

This separation becomes increasingly important as the platform grows.

---

## Future Architecture

The current implementation provides a foundation for more advanced multi-tenant capabilities.

Potential future architecture:

```text
                         Platform
                            │
               ┌────────────┴────────────┐
               │                         │
          Tenant Admin              Platform Admin
               │                         │
               ▼                         ▼
        Tenant Configuration       Tenant Provisioning
               │
               ▼
        ┌─────────────────┐
        │ Shared Backend  │
        └────────┬────────┘
                 │
        ┌────────┴────────┐
        │                 │
        ▼                 ▼
    Tenant A           Tenant B
        │                 │
        ▼                 ▼
   Custom Domain      Custom Domain
```

Future versions can introduce:

* Custom domains
* Tenant-specific authentication
* Tenant administrators
* Advanced permissions
* Tenant-level APIs
* Subscription management
* Billing
* Usage tracking
* Tenant analytics
* Feature flags
* Custom themes
* Tenant-specific modules
* Mobile clients

---

## Local Development

During local development, tenant domains can be simulated using local hostname configuration.

For example:

```text
customer1.localhost
customer2.localhost
```

or custom development domains configured through the operating system hosts file.

The important requirement is that the application receives the hostname so the tenant resolver can determine which tenant should be rendered.

---

## Running Locally

### Prerequisites

* Node.js
* npm
* MongoDB
* Git

### Clone

```bash
git clone https://github.com/AsimAliMurtaza/multitenant-platform.git

cd multitenant-platform
```

### Install dependencies

```bash
npm install
```

### Configure environment variables

Create the appropriate `.env.local` configuration for the local MongoDB instance and application settings.

Example:

```env
MONGODB_URI=mongodb://localhost:27017/multitenant-platform
```

Never commit production credentials or secrets.

### Start the development server

```bash
npm run dev
```

The application will normally be available at:

```text
http://localhost:3000
```

Tenant-specific domains can then be configured for local development.

---

## Production Considerations

A production multi-tenant deployment requires additional infrastructure beyond the application itself.

Important areas include:

### Wildcard DNS

A wildcard DNS record can route tenant subdomains toward the application.

Example:

```text
*.example.com
```

### Reverse Proxy / Hosting

The hosting layer must preserve the incoming hostname so the application can perform tenant resolution.

### Database Isolation

Tenant data must be carefully scoped so that one tenant cannot access another tenant's data.

### Authentication

User identity and tenant membership must be validated on protected operations.

### Authorization

Every tenant-scoped resource should verify that the authenticated user has permission to access the requested tenant.

### Caching

Caching must account for tenant identity to avoid accidentally serving one tenant's content to another.

### Observability

Logs and metrics should include tenant context to make production debugging easier.

---

## Security Model

Multi-tenancy introduces an additional security boundary.

The application must never rely solely on frontend logic to determine which tenant a user can access.

Tenant context should be validated server-side.

A simplified authorization flow:

```text
Authenticated User
        │
        ▼
Determine Tenant
        │
        ▼
Verify Membership
        │
        ▼
Authorize Resource
        │
        ▼
Access Tenant Data
```

This approach helps prevent cross-tenant data access.

---

## Engineering Goals

This project focuses on understanding and implementing the architectural challenges involved in building shared multi-tenant applications.

Key engineering goals include:

* Tenant isolation
* Maintainable architecture
* Centralized configuration
* Domain-based tenant resolution
* Scalable application design
* Secure tenant authorization
* Reusable application components
* Extensible backend APIs
* Support for future clients

---

## Roadmap

### Foundation

* [x] Shared application
* [x] Tenant resolution concept
* [x] Tenant configuration
* [x] Tenant-specific branding
* [x] MongoDB integration
* [x] Local tenant testing

### Next

* [ ] Production wildcard DNS
* [ ] Custom domain support
* [ ] Tenant administration
* [ ] Tenant-level authentication
* [ ] Role-based permissions
* [ ] Tenant isolation middleware
* [ ] Tenant-aware API architecture
* [ ] Platform administration
* [ ] Automated tenant provisioning

### Future

* [ ] Billing and subscriptions
* [ ] Usage analytics
* [ ] Feature flags
* [ ] Tenant-specific modules
* [ ] Mobile API
* [ ] Advanced observability
* [ ] Production deployment

---

## Project Status

**Active Development / Proof of Concept**

This project is being developed as a foundation for a larger production-oriented multi-tenant SaaS platform.

The architecture and implementation are expected to evolve as additional tenant management, security, deployment, and SaaS capabilities are introduced.

---

## Author

**Asim Ali Murtaza**

Software Engineer focused on AI engineering and full-stack development.

* GitHub: https://github.com/AsimAliMurtaza
* LinkedIn: https://www.linkedin.com/in/asimalimurtaza/
* Portfolio: https://asimalimurtaza.lovable.app/

---

## License

This project is currently under active development. Licensing and contribution guidelines may be added as the project matures.
