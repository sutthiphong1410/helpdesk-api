import { prisma } from "../lib/prisma.js";

export async function findAllDepartments() {
  return prisma.department.findMany({ orderBy: { id: "asc" } });
}

export async function createDepartment(name: string) {
  return prisma.department.create({ data: { name } });
}

export async function updateDepartment(id: number, name: string) {
  return prisma.department.update({ where: { id }, data: { name } });
}