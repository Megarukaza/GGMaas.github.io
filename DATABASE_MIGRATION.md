# Database migration

The live API uses Azure PostgreSQL database `portfoliodb`. The local database is SQL Server/LocalDB, so a SQL Server backup cannot be restored directly into PostgreSQL.

EF Core migrations create/update the schema; they do not copy local records. The Azure schema is already present. To transfer site content, move the `Projects` and `Blogposts` rows only:

| Table | Columns |
|---|---|
| `Projects` | `Id, Name, Description, img, link, year` |
| `Blogposts` | `Id, Title, Description, Date` |

## Export from local SQL Server

In SQL Server Management Studio (SSMS), connect to the local `PortfolioDb` database and use **Tasks → Export Data**. Export `dbo.Projects` and `dbo.Blogposts` to separate CSV files. Include the `Id` column and column headers.

## Import into Azure PostgreSQL

1. In pgAdmin, connect to the Azure server and open `portfoliodb`.
2. For each existing table, right-click it and select **Import/Export Data**. Choose **Import**, select its CSV, enable **Header**, and map the matching columns.
3. Run these statements in pgAdmin's Query Tool to reset identity sequences after importing explicit IDs:

```sql
SELECT setval(pg_get_serial_sequence('"Projects"', 'Id'), COALESCE(MAX("Id"), 1), MAX("Id") IS NOT NULL)
FROM "Projects";

SELECT setval(pg_get_serial_sequence('"Blogposts"', 'Id'), COALESCE(MAX("Id"), 1), MAX("Id") IS NOT NULL)
FROM "Blogposts";
```

Import only into empty tables or resolve duplicate IDs first. Do not clear live tables to make an import succeed. Keep CSV exports private. This procedure does not transfer ASP.NET Identity users or passwords.

If the source database is PostgreSQL instead, use `pg_dump` and `pg_restore`; do not use those tools for SQL Server/LocalDB.
