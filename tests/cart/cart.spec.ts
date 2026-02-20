import { expect } from '@playwright/test';

// ВАЖНО: в этом шаблоне может быть свой экспорт test (со storageState).
// 1) Сначала пробуй так:
import { test } from '../../src/fixtures/baseTest';

import { InventoryPage } from '../../src/pages/InventoryPage';
import { CartPage } from '../../src/pages/CartPage';

const ITEM1 = 'Sauce Labs Backpack';
const ITEM2 = 'Sauce Labs Bike Light';

test.describe('LR-9 Cart', () => {
    test.beforeEach(async ({ page }) => {
        const inv = new InventoryPage(page);
        const cart = new CartPage(page);

        // Мы уже залогинены благодаря storageState
        await inv.open();

        // очистка корзины перед каждым тестом
        await cart.open();
        await cart.expectOpened();
        await cart.removeAllItems();

        // обратно в товары
        await cart.continueShopping();
        await expect(page).toHaveURL(/inventory\.html/);

        // badge должен быть 0
        await expect(await inv.getCartBadgeCount()).toBe(0);
    });

    test('1) Добавить 1 товар → badge=1 → товар есть в корзине', async ({ page }) => {
        const inv = new InventoryPage(page);
        const cart = new CartPage(page);

        await inv.open();
        await inv.addItem(ITEM1);

        await expect(await inv.getCartBadgeCount()).toBe(1);

        await inv.openCart();
        await cart.expectOpened();
        await cart.expectItemVisible(ITEM1);
    });

    test('2) Добавить 2 товара → badge=2 → оба в корзине', async ({ page }) => {
        const inv = new InventoryPage(page);
        const cart = new CartPage(page);

        await inv.open();
        await inv.addItem(ITEM1);
        await inv.addItem(ITEM2);

        await expect(await inv.getCartBadgeCount()).toBe(2);

        await inv.openCart();
        await cart.expectOpened();
        await cart.expectItemVisible(ITEM1);
        await cart.expectItemVisible(ITEM2);
    });

    test('3) Удалить товар на Inventory → badge уменьшается → в корзине остался 1', async ({ page }) => {
        const inv = new InventoryPage(page);
        const cart = new CartPage(page);

        await inv.open();
        await inv.addItem(ITEM1);
        await inv.addItem(ITEM2);
        await expect(await inv.getCartBadgeCount()).toBe(2);

        await inv.removeItem(ITEM2);
        await expect(await inv.getCartBadgeCount()).toBe(1);

        await inv.openCart();
        await cart.expectOpened();
        await cart.expectItemVisible(ITEM1);
        await cart.expectItemNotVisible(ITEM2);
    });

    test('4) Удалить товар в корзине → badge уменьшается → товара нет', async ({ page }) => {
        const inv = new InventoryPage(page);
        const cart = new CartPage(page);

        await inv.open();
        await inv.addItem(ITEM1);
        await inv.addItem(ITEM2);
        await expect(await inv.getCartBadgeCount()).toBe(2);

        await inv.openCart();
        await cart.expectOpened();

        await cart.removeItem(ITEM1);

        // badge должен стать 1
        await expect(await inv.getCartBadgeCount()).toBe(1);

        await cart.expectItemNotVisible(ITEM1);
        await cart.expectItemVisible(ITEM2);
    });

    test('5) Continue Shopping возвращает на Inventory и badge сохраняется', async ({ page }) => {
        const inv = new InventoryPage(page);
        const cart = new CartPage(page);

        await inv.open();
        await inv.addItem(ITEM1);
        await expect(await inv.getCartBadgeCount()).toBe(1);

        await inv.openCart();
        await cart.expectOpened();

        await cart.continueShopping();
        await expect(page).toHaveURL(/inventory\.html/);

        await expect(await inv.getCartBadgeCount()).toBe(1);
    });
});