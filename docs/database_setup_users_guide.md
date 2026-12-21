# Database Setup & MySQL User Creation

[<- Back to README](../README.md)

## Isolated Databases
A single MySQL container on `amulkart-network` hosts three separate databases:
* `amulkart_dev` — Development (`ddl-auto: update`)
* `amulkart_qa` — QA (`ddl-auto: validate`)
* `amulkart_prod` — Production (`ddl-auto: validate`)

## Connecting & Creating Users
Open MySQL inside the container as root:
```bash
docker exec -it mysql mysql -u root -p
```

Run `CREATE USER` **before** `GRANT` (avoids MySQL Error 1410):
```sql
CREATE DATABASE IF NOT EXISTS amulkart_dev;
CREATE DATABASE IF NOT EXISTS amulkart_qa;
CREATE DATABASE IF NOT EXISTS amulkart_prod;

CREATE USER IF NOT EXISTS 'prod_user'@'172.22.0.%' IDENTIFIED BY '<strong_password>';
ALTER USER 'prod_user'@'172.22.0.%' IDENTIFIED BY '<strong_password>';
GRANT ALL PRIVILEGES ON amulkart_prod.* TO 'prod_user'@'172.22.0.%';

FLUSH PRIVILEGES;
SHOW GRANTS FOR 'prod_user'@'172.22.0.%';
```
*(Repeat for your `dev` and `qa` users, then type `exit;`.)*

## Common MySQL Errors
* **Error 1045 (Access denied, password YES):** User host pattern doesn't match the container subnet or password doesn't match `.env`. Re-run `CREATE USER` / `ALTER USER`.
* **Error 1044 (Access denied to database):** Missing `GRANT` after `CREATE USER`. Re-run `GRANT ALL PRIVILEGES ...; FLUSH PRIVILEGES;`.
* **Error 1064 (SQL syntax error):** Avoid pasting previous `Query OK` output lines back into the `mysql>` prompt.