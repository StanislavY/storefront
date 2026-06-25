import { expect, test } from "@playwright/test";

test("opens recovery request from the home page", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Покупка начинается с QR-кода ячейки" })).toBeVisible();
  await page.getByRole("link", { name: "Восстановить покупки" }).click();
  await expect(page).toHaveURL(/\/recovery\/request$/);
  await expect(page.getByRole("heading", { name: "Восстановить покупки по e-mail" })).toBeVisible();
});

test("redirects legacy purchase links into recovery flow", async ({ page }) => {
  await page.goto("/?purchase_id=legacy-123");
  await expect(page).toHaveURL(/\/recovery\/request\?from=legacy-purchase-link$/);
});

test("keeps canonical product route for buyer QR links", async ({ page }) => {
  await page.goto("/purchase?cell_id=C01&locker_id=locker-1");
  await expect(page).toHaveURL(/\/product\?cell_id=C01&locker_id=locker-1$/);
});

test("redirects returned checkout without context into recovery flow", async ({ page }) => {
  await page.goto("/checkout/chk-return-1?provider=yookassa&returned=1");
  await expect(page).toHaveURL(/\/recovery\/request\?from=checkout-chk-return-1$/);
});
