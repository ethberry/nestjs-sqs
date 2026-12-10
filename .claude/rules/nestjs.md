---
paths:
  - "**/*.ts"
---

<!-- Shared rule (stacks: nestjs). Maintained outside this repository; local edits are overwritten. -->

# NestJS

## Services return pure entities

A service method returns the entity as TypeORM loads it (with the relations it asked for), a list of entities, or `[entities, count]`. The controller returns that value unchanged.

- Do not add properties to an entity that are not its columns or relations, and do not build a separate response object from it.
- Do not widen a return type with an intersection (`Entity & { … }`), and do not cast an entity to such a type.
- An entity interface in the shared types declares only the entity's columns and relations.
- Data the entity already holds (a JSON column, a relation) is read by the consumer from the entity. Another entity is loaded through its own route or service.

```ts
// ❌ BAD — an extra property attached to the entity, carried by an intersection type
public async findOne(id: number): Promise<(TokenEntity & { parents: TokenEntity[] }) | null> {
  const tokenEntity = await this.tokenEntityRepository.findOne({ where: { id } });
  const parents = await this.tokenEntityRepository.find({ where: { tokenId: In(parentIds) } });
  return Object.assign(tokenEntity, { parents });
}

// ✅ GOOD
public findOne(id: number): Promise<TokenEntity | null> {
  return this.tokenEntityRepository.findOne({ where: { id }, relations: { template: true } });
}
```

```ts
// ❌ BAD — a cast to an invented type
const { items } = eventHistoryEntity as EventHistoryEntity & { items: AssetComponentHistoryEntity[] };

// ✅ GOOD — the relation the entity declares
const { assets } = eventHistoryEntity;
```

### Interfaces hold only what is in the database

An entity implements its interface, the entity is stored in the database, and the same entity goes to the frontend. So an interface property is a column or a relation, nothing else. Never invent a property for a page, a count or a computed value.

```ts
// ❌ BAD — properties that no table has
export interface IToken extends IIdDateBase {
  metadata: Record<string, string>;
  parents?: IToken[];
}
export interface IReferralTree extends IIdDateBase {
  levels?: IReferralProgram[];
}

// ✅ GOOD — columns and relations only
export interface IToken extends IIdDateBase {
  metadata: Record<string, string>;
  template?: ITemplate;
}
```

```ts
// ❌ BAD — a raw row typed with an invented field
const rows: Array<IReferralLeaderboard & { total: number }> = await this.repository.query(sql);

// ✅ GOOD — the type of what the query returns, and the count from the database
const [list, count] = await queryBuilder.getManyAndCount();
```

## Search returns what the database counted

A search returns `[rows, count]` where both come from the database (`findAndCount`, `getManyAndCount`, or a `COUNT` in the same query). A list built in code and returned with its own length only pretends to be a search.

```ts
// ❌ BAD — a loop collects rows, the length pretends to be a count
const trees: ReferralTreeEntity[] = [];
for (const entity of entities) {
  trees.push(await treeRepository.findDescendantsTree(entity));
}
return [trees, trees.length];

// ✅ GOOD — the database filters, pages and counts
return this.referralTreeEntityRepository.findAndCount({ where, skip, take });
```

## Method names

Use the names the rest of the code uses: `search`, `findOne`, `findAll`, `autocomplete`, `count`. Routes are public or not by their guards, never by the method name; do not add suffixes such as `Public`.

```ts
// ❌ BAD
public searchPublic(dto: TemplateSearchDto): Promise<[TemplateEntity[], number]> {}
public autocompletePublic(dto: TemplateAutocompleteDto): Promise<TemplateEntity[]> {}

// ✅ GOOD
public search(dto: TemplateSearchDto): Promise<[TemplateEntity[], number]> {}
public autocomplete(dto: TemplateAutocompleteDto): Promise<TemplateEntity[]> {}
```

## Where validation goes

Everything a route receives from the user (query, body, params beyond a plain id) comes in through a DTO class with class-validator decorators. A service called by a controller never takes an unvalidated inline object.

```ts
// ❌ BAD — merchantIds reach the query unchecked
@Get("/")
public search(@Query() dto: { merchantIds?: number[] }, @User() userEntity: UserEntity) {
  return this.referralTreeService.search(dto, userEntity.wallet);
}

// ✅ GOOD — a DTO validates every field
export class ReferralTreeSearchDto extends PaginationDto implements IReferralTreeSearchDto {
  @ApiPropertyOptional({ type: Number, isArray: true, minimum: 1 })
  @IsOptional()
  @IsArray({ message: "typeMismatch" })
  @IsInt({ each: true, message: "typeMismatch" })
  @Min(1, { each: true, message: "rangeUnderflow" })
  @Type(() => Number)
  public merchantIds: Array<number>;
}

@Get("/")
public search(@Query() dto: ReferralTreeSearchDto, @User() userEntity: UserEntity) {
  return this.referralTreeService.search(dto, userEntity.wallet);
}
```

- DTO validation for transport-level input checks.
- Service-level validation for business rules that need loaded entities, ownership checks, provider resolution or current state.
- Do not call external providers when an input can be rejected locally.
- Keep flow-specific validation close to the flow.

## Controller and service method order

When adding a method to a NestJS **controller** or **service**, **append** it — do not insert between existing methods.

### Public before private (services)

In **services**, keep this order:

1. Constructor and lifecycle hooks (`onModuleInit`, `onModuleDestroy`, …)
2. **Public** methods — new public methods go **after** the last existing public method
3. **Private** methods — new private methods go **after** the last existing private method

**New public methods must not be placed below private helpers.**

Controllers expose only public handlers; add new routes at the **bottom of the class**.

### Controller

```typescript
// ✅ GOOD — new handler last
async syncBalances(...) { ... }

async getTotalBalanceByAsset(...) { ... }
```

```typescript
// ❌ BAD — do not insert between existing handlers
async getSystemBalances(...) { ... }

async getTotalBalanceByAsset(...) { ... }  // wrong place

async getAccountFullBalance(...) { ... }
```

### Service

```typescript
// ✅ GOOD — new public after other public, before private
async syncBalances(...) { ... }

async getTotalBalanceByAsset(...) { ... }

private handleContractError(...) { ... }
```

```typescript
// ❌ BAD — public below private
private handleContractError(...) { ... }

async getTotalBalanceByAsset(...) { ... }
```

### When editing

- Add only the new method in the correct position; do not reorder unrelated existing methods.
- Test files (`*.spec.ts`, `*.e2e-spec.ts`) are not covered by this rule.

## No redundant re-exports

### Do not add

- An `index.ts` (or barrel) whose **only** job is to re-export from 3rd party package when consumers can import that place directly.

```ts
// ❌ BAD — a local index.ts that only forwards a package
export { Request } from "express";

// ✅ GOOD — import from the package itself
import { Request } from "express";
```

### Allowed

- **Barrels that add value**: more than one substantive export, or local types/constants alongside re-exports.

### When removing a redundant barrel

- Update all imports to the **canonical path** (concrete file or original package).
- **Delete** the redundant `index.ts` (do not leave an empty or deprecated stub).

### Relation to feature barrels

Prefer `from './dto/update'` / `from './interfaces/import'` over `from './dto'` / `from './interfaces'` **when** the barrel would only forward a single file. If a folder grows multiple DTOs or interfaces, a barrel that lists **each** of them is fine.
