-- Sincroniza status dos funcionários já desligados (user.active = false) para status = inactive
UPDATE "Employee"
SET status = 'inactive'
WHERE "userId" IN (SELECT id FROM "User" WHERE active = false);