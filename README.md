# Iridium

**Lua's syntax. Rust's guarantees.**

Iridium is a statically checked, memory-safe programming language that a Lua programmer can read on day one. Ownership, borrowing, checked `nil` and exhaustiveness are all **inferred**. There is no `&`, no lifetime syntax and no type annotation to write.

This repository is the source of the Iridium website at <https://iridium-lang.github.io>. The compiler, standard library and specification live in [iridium/iridium](https://github.com/iridium-lang/iridium).

## A first look

```lua
-- Types and parameter modes are inferred.
-- `deposit` changes `acct` in place, so `a` is still usable.
function make_account(owner)
    return { owner = owner, balance = 0 }
end

function deposit(acct, amount)
    acct.balance = acct.balance + amount
end

local a = make_account("Ada")
deposit(a, 50)
print(a.balance)                        -- 50
```

## Design goals

- **Familiar.** `local`, `function ... end`, `..` for joining strings, `--` comments and 1-based arrays all work the way they do in Lua.
- **Safe by default.** Programs that could use freed or moved data, index a missing value, or overflow silently are rejected or stopped with a clear error.
- **Quiet.** The safety rules are inferred, so the code you write looks like plain Lua.
- **Helpful.** Errors are rustc-style diagnostics with a code, a location, labelled source lines and a fix hint.

## What is new compared to Lua

| Topic | Lua | Iridium |
| --- | --- | --- |
| Type errors | Found while running | Found by the checker before the program runs |
| Assigning a table | Two names, one table | Moves the table. Use `copy` for two |
| Missing index | `nil` flows on silently | A maybe-value you must handle |
| Integer overflow | Can wrap | Panics, or use `math.checked_add` |
| Extras | | `continue`, `+=`, `copy` |

## Language tour

### Basics

Comments start with `--`. Arrays and indexing are 1-based. Types are inferred. Source files end in `.ir`.

```lua
local name = "Ada"
print("hello, " .. name)
print(tostring(3))
```

### Control flow

Lua's forms, plus `continue` and compound assignment such as `+=`.

```lua
local function classify(n)
    if n < 0 then
        return "negative"
    elseif n == 0 then
        return "zero"
    else
        return "positive"
    end
end

local i = 1
while i <= 5 do
    print(i, classify(i))
    i += 1
end

for j = 1, 10, 2 do
    if j == 5 then continue end
    print(j)                            -- 1 3 7 9
end
```

### Tables and methods

A table plus functions gives you the familiar Lua class pattern, now statically checked.

```lua
local Account = {}

function Account.new(owner)
    return { owner = owner, balance = 0 }
end

function Account:deposit(amount)
    self.balance = self.balance + amount
end

function Account:describe()
    return self.owner .. " has " .. tostring(self.balance)
end

local a = Account.new("Ada")
a:deposit(50)
a:deposit(25)
print(a:describe())                     -- Ada has 75
```

### Ownership

For every use of a value the compiler decides whether it is **borrowed**, **changed in place** or **moved**. You never write which. The case you will notice first is tables: assigning one moves it, and `copy` gives you an independent deep copy.

```lua
local a = { 1, 2, 3 }
local b = copy(a)                       -- explicit deep copy
b[1] = 99
print(a[1], b[1])                       -- 1 99
```

Using a value after it has moved is a compile error, not a crash:

```lua
local a = { 1, 2 }
local b = a
print(a[1])
```

```text
error[IR0382]: `a` was moved and can no longer be used
  --> use-after-move.ir:3:7
   |
 2 | local b = a
   |           - moved here (tables are not copied automatically)
 3 | print(a[1])
   |       ^ `a` is used here after the move
   |
   = help: if you need both, copy it: `local b = copy(a)`
```

Ways to fix a move error: copy the value, switch to using only the new name, or move the use before the move.

### Nil safety

Indexing yields a value that may be missing. Handle it with `or` for a default, or with an explicit `nil` check, or the program does not compile.

```lua
local names = { "Ada", "Alan" }

local first = names[3]                  -- might be missing
print(first or "nobody")                -- nobody

local second = names[2]
if second ~= nil then
    print(second)                       -- Alan
end
```

### Standard library

Three namespaces: `string`, `math` and `table`, plus the globals `print`, `tostring`, `copy` and `require`.

```lua
print(string.upper("iridium"))          -- IRIDIUM
print(string.format("{} v{}", "iridium", 1))
print(string.split("a:b:c", ":")[2])    -- b
print(math.max(1, 9, 4))                -- 9

-- Overflow is checked. This returns nil instead of wrapping.
local maybe = math.checked_add(9223372036854775807, 1)
if maybe == nil then print("overflow caught") end
```

### Modules

A file is a module. Top-level declarations that are not `local` are exported.

```lua
-- util.ir
version = "1.0"
local secret = "hidden"

function greet(name)
    return "hello, " .. name .. " (v" .. version .. ")"
end
```

```lua
-- main.ir
local util = require("./util")
print(util.greet("ada"))
```

### Panics

Runtime failures are diagnostics too, and the process exits with code `101`.

| Code | Meaning |
| --- | --- |
| `IR0382` | A value was used after it was moved (compile error) |
| `IR0601` | Arithmetic overflow |
| `IR0602` | Divide by zero |
| `IR0603` | Index out of range |

Run `ir explain CODE` for the long explanation of any diagnostic.

## The toolchain

The compiler is a single binary called `ir`.

| Command | What it does |
| --- | --- |
| `ir run FILE.ir` | Type-check, then run in the checked interpreter |
| `ir check FILE.ir` | Type-check only |
| `ir build FILE.ir -o OUT` | Compile to a native executable |
| `ir fmt FILE.ir` | Format in place |
| `ir repl` | Interactive REPL |
| `ir explain CODE` | Long explanation of a diagnostic code |

There are three ways to run a program: a checked interpreter, a MIR interpreter, and a native compiler built on Cranelift. Only `ir build` needs a C linker such as `gcc`.

## Editor support

VS Code and Zed extensions live in the compiler repository under `editors/`. Both give syntax highlighting and snippets. The VS Code extension adds completion and hover docs.

## Learn more

The website covers the language in depth:

- **Install**: Arch Linux repository, Windows and other Linux, or build from source
- **Guide**: from an empty file to a native executable
- **Tutorial**: ten short chapters from values to modules
- **Language**: every feature on one page
- **Ownership** and **Diagnostics**: the two ideas worth reading closely
- **Cheat sheet**, **Examples**, **How it runs**, **Editors** and **FAQ**

Compiler source, releases and the formal specification: <https://github.com/iridium-lang/iridium>

## License

Iridium is MIT licensed.
