import { expect, type Locator, type Page } from '@playwright/test';

function toSauceId(name: string): string {
    return name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
}

export class CartPage {
    readonly page: Page;

    readonly title: Locator;
    readonly checkoutBtn: Locator;
    readonly continueBtn: Locator;

    constructor(page: Page) {
        this.page = page;
        this.title = page.locator('[data-test="title"]');
        this.checkoutBtn = page.locator('[data-test="checkout"]');
        this.continueBtn = page.locator('[data-test="continue-shopping"]');
    }

    async open() {
        await this.page.goto('/cart.html');
    }

    async expectOpened() {
        await expect(this.page).toHaveURL(/\/cart\.html/);
        await expect(this.title).toHaveText('Your Cart');
    }

    async expectItemVisible(name: string) {
        await expect(this.page.locator('.inventory_item_name', { hasText: name })).toBeVisible();
    }

    async expectItemNotVisible(name: string) {
        await expect(this.page.locator('.inventory_item_name', { hasText: name })).toHaveCount(0);
    }

    async removeItem(name: string) {
        const id = toSauceId(name);
        await this.page.locator(`[data-test="remove-${id}"]`).click();
    }

    async continueShopping() {
        await this.continueBtn.click();
    }

    async checkout() {
        await this.checkoutBtn.click();
    }

    async removeAllItems() {
        const removeButtons = this.page.locator('[data-test^="remove-"]');
        const count = await removeButtons.count();
        for (let i = 0; i < count; i++) {
            await removeButtons.first().click();
        }
    }
}