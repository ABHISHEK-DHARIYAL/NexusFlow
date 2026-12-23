// Prisma returns BigInt for githubRepoId, file sizes and language bytes.
// JSON.stringify throws on BigInt, so res.json() would fail without this.
(BigInt.prototype as any).toJSON = function (this: bigint) {
  return Number.isSafeInteger(Number(this)) ? Number(this) : this.toString();
};
