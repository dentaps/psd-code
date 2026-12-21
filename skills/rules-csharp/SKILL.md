---
name: rules-csharp
description: C# coding rules distilled from SonarQube's default C# profile (Sonar way), with a performance-first loop/LINQ policy. Use when writing or reviewing any C# (.cs, .csproj, .sln); `engineer` invokes it automatically for C# work.
---
# C# rules (Sonar way, perf-adjusted)

Source: SonarSource/sonar-dotnet `Sonar_way_profile.json` + rule metadata (IDs below checked against it). The rules site is gone; IDs map to `rules.sonarsource.com`-style RSPEC keys. For the full set, build with the `SonarAnalyzer.CSharp` analyzer (only add it if the user wants it).

## Loop / LINQ policy (overrides S3267)
S3267 ("simplify loops with LINQ") is **not** followed. Choose by path:
- **Hot path** (benchmarked, per-request, per-item, inner loops): plain `for` over arrays/`List<T>`/`Span<T>`; `foreach` only on a concrete `List<T>`/array/span type (struct enumerator, no alloc). Filter with `if`/`continue`. No LINQ: it allocates enumerators, closures and delegates. For the very hottest `List<T>` loops: `CollectionsMarshal.AsSpan(list)`.
- **Cold path** (startup, config, tests, rarely run): LINQ is fine when clearer. Never enumerate the same `IEnumerable` twice; materialize once (`ToArray`/`ToList`).
- Emptiness/size: `Count`/`Length` property on collections; `Any()` only on a bare `IEnumerable` (S1155). Index `IList` directly, not `ElementAt/First/Last` (S6608). Filter before sort (S6607); `ThenBy`, never a second `OrderBy` (S3169). `Contains` over `Any(x => x == v)` (S6617); `Min`/`Max` on sorted sets (S6609).
- Pre-size collections and `StringBuilder`; no `+` string concat in loops (S1643); `StartsWith(char)` (S6610); `Substring(start)` form (S4635); `string.Create` over `FormattableString` (S6618).
- Also on hot paths: `sealed` classes (S3260), `static` lambdas, structs/`Span`/`ArrayPool` over short-lived arrays, `ValueTask` where results are often sync, no `GC.Collect` (S1215).

## Bugs: never ship
S2259 null dereference · S2583/S2589 always-true/false conditions · S1751 one-iteration loop · S1862 duplicate `else if` condition · S2190 infinite loop/recursion · S2201 ignored return value · S2222 lock not released on all paths · S2551 never lock on `this`/`typeof`/strings/public objects · S2930 dispose `IDisposable` · S3966 no double dispose · S3168 no `async void` · S4143 unconditional collection overwrite · S4158 empty collection read · S2955 null-compare on unconstrained generic · S2328 `GetHashCode` on mutable fields · S2183 bad shift · S2275 bad composite format · S3869 `DangerousGetHandle` · S6674 bad log template syntax.

## Vulnerabilities / hotspots: never ship
S2068 hard-coded credentials · S2077 formatted SQL (parameterize) · S2115 weak DB password · S2053 unpredictable salt · S2245 PRNG in security (use `RandomNumberGenerator`) · S3329 predictable CBC IV · S4426 key size · S4790 weak hash · S5547 weak cipher · S4423 weak TLS · S4830 verify certificates · S5332 no clear-text protocols · S5445 insecure temp files · S5659 JWT sign+verify strong · S5766 validate on deserialization · S4502 CSRF on · S4507 no debug in prod · S5122 restrict CORS · S5693 limit request size · S3330 HttpOnly cookies.

## Code smells: follow
- **Size/complexity:** S3776 cognitive complexity ≤ 15 · S107 ≤ 7 parameters · S1066 merge `if`s · S1199 no nested blocks · S3358 no nested ternary · S1121 no assignment in sub-expressions · S2681 braces on multiline blocks.
- **Dead code:** S1481 unused locals · S1854 unused assignments · S1144 unused private members · S1172 unused parameters · S2326 unused type parameters · S125 no commented-out code · S1186 no empty methods · S1116 no empty statements · S3626 redundant jumps · S1125 no redundant bool literals · S1905 no redundant casts · S3604 redundant initializers · S1133 remove deprecated code.
- **Naming/structure:** S101 PascalCase types · S1104 no public fields · S2386 no `public static` mutable fields · S1118 utility classes: static or private ctor · S2933 `readonly` when only set in ctor · S2325 `static` when no instance data · S4136 group overloads · S4144 no identical method bodies · S1192 no duplicated literals (use const).
- **Exceptions:** S112 never throw `Exception`/`ApplicationException` (throw specific) · S2486 no swallowed generic catch · S1696 never catch `NullReferenceException` · S2139 log **or** rethrow, not both · S3445 `throw;` not `throw ex;`.
- **Equality/disposal:** S3881 correct `IDisposable` pattern · S3971 no stray `GC.SuppressFinalize` · S3897 `IEquatable<T>` with `Equals(T)` · S4035 seal `IEquatable<T>` classes · S1210 override `Equals`/operators with `IComparable`.
- **API shape:** S1168 return empty collections, not null · S2368 no multidimensional array params · S3220 avoid ambiguous `params` overloads · S2743 no static fields in generic types · S3011 no reflection to bypass access.
- **Time:** S6561 `Stopwatch`, not `DateTime.Now`, for timing · S6562 set `DateTimeKind` · S6580 pass a format provider when parsing · S6588 `DateTime.UnixEpoch`.
- **Logging:** S6667 pass the exception in `catch` logs · S6668/S6673 correct argument order · S6672 `ILogger<T>` matches the enclosing type · S6678 PascalCase placeholders · no string interpolation in log calls.
- **ASP.NET:** S6965 annotate actions with an HTTP verb · S6964 nullable/`required` value-type inputs · S6966 use the awaitable method · S6419 Azure Functions stateless.

## Use
1. Before writing C#: read this file. 2. While writing: apply the loop policy and the bug/vuln lists without exception; smells by judgment under ponytail (don't refactor untouched code). 3. Before the advisor review: scan the diff against these lists and say which rules you intentionally deviated from.
