import { beforeEach, describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import { faker } from "@faker-js/faker";

import type { AppError } from "~/errors";

import { createTestUser } from "~/test/server-utils";

import type { User } from "../db/schema";

import {
  createTodo,
  deleteAllTodos,
  deleteTodo,
  getTodos,
} from "./todo-service";
import { todos } from "../db/schema";
import { db } from "../db";

describe("todo service", () => {
  let testUser: User;

  beforeEach(async () => {
    testUser = await createTestUser();
  });

  describe("getTodos", () => {
    it("should return empty array when user has no todos", async () => {
      const result = await getTodos(testUser);

      expect(result).toStrictEqual([]);
    });

    it("should return todos for the user ordered by createdAt desc", async () => {
      await db.insert(todos).values([
        { content: "First todo", userId: testUser.id },
        { content: "Second todo", userId: testUser.id },
      ]);

      const result = await getTodos(testUser);

      expect(result).toHaveLength(2);
      expect(result[0].createdAt.getTime()).toBeGreaterThanOrEqual(
        result[1].createdAt.getTime()
      );
    });

    it("should only return todos belonging to the requesting user", async () => {
      const otherUser = await createTestUser();

      await db.insert(todos).values([
        { content: "My todo", userId: testUser.id },
        { content: "Other user's todo", userId: otherUser.id },
      ]);

      const result = await getTodos(testUser);

      expect(result).toHaveLength(1);
      expect(result[0].content).toBe("My todo");
    });
  });

  describe("createTodo", () => {
    it("should create a todo and return it", async () => {
      const content = faker.lorem.sentence();
      const beforeCreate = Date.now();

      const todo = await createTodo(testUser, content);
      const afterCreate = Date.now();

      expect(todo.content).toBe(content);
      expect(todo.createdAt.getTime()).toBeGreaterThanOrEqual(beforeCreate);
      expect(todo.createdAt.getTime()).toBeLessThanOrEqual(afterCreate);
      expect(todo.userId).toBe(testUser.id);
    });

    it("should persist the todo in the database", async () => {
      const content = faker.lorem.sentence();

      const todo = await createTodo(testUser, content);

      const fromDb = await db.query.todos.findFirst({
        where: { id: todo.id },
      });

      if (!fromDb) throw new Error("fromDb should exist");

      expect(fromDb.content).toBe(content);
      expect(fromDb.userId).toBe(testUser.id);
    });
  });

  describe("deleteTodo", () => {
    it("should delete a todo and return success", async () => {
      const [todo] = await db
        .insert(todos)
        .values({ content: "To delete", userId: testUser.id })
        .returning();

      const result = await deleteTodo(testUser, todo.id);

      expect(result).toStrictEqual({ success: true });

      const fromDb = await db.query.todos.findFirst({
        where: { id: todo.id },
      });

      expect(fromDb).toBeUndefined();
    });

    it("should not delete a todo belonging to another user", async () => {
      const otherUser = await createTestUser();
      const [otherTodo] = await db
        .insert(todos)
        .values({ content: "Other's todo", userId: otherUser.id })
        .returning();

      await expect(deleteTodo(testUser, otherTodo.id)).rejects.toMatchObject({
        code: "NOT_FOUND",
      } satisfies Partial<AppError>);

      const fromDb = await db.query.todos.findFirst({
        where: { id: otherTodo.id },
      });

      expect(fromDb).toBeDefined();
    });

    it("should throw NOT_FOUND when the todo does not exist", async () => {
      await expect(
        deleteTodo(testUser, "00000000-0000-0000-0000-000000000000")
      ).rejects.toMatchObject({
        code: "NOT_FOUND",
      } satisfies Partial<AppError>);
    });
  });

  describe("deleteAllTodos", () => {
    it("should delete all todos for the user and return success", async () => {
      await db.insert(todos).values([
        { content: "Todo 1", userId: testUser.id },
        { content: "Todo 2", userId: testUser.id },
        { content: "Todo 3", userId: testUser.id },
      ]);

      const result = await deleteAllTodos(testUser);

      expect(result).toStrictEqual({ success: true });

      const remaining = await getTodos(testUser);

      expect(remaining).toHaveLength(0);
    });

    it("should only delete todos for the requesting user", async () => {
      const otherUser = await createTestUser();

      await db.insert(todos).values([
        { content: "My todo", userId: testUser.id },
        { content: "Other's todo", userId: otherUser.id },
      ]);

      await deleteAllTodos(testUser);

      const otherUserTodos = await db
        .select()
        .from(todos)
        .where(eq(todos.userId, otherUser.id));

      expect(otherUserTodos).toHaveLength(1);
      expect(otherUserTodos[0].content).toBe("Other's todo");
    });
  });
});
