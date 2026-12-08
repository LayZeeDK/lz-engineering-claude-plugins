# Code Smells index (unified taxonomy)

Scope: one unified taxonomy of bad smells: 24 smells that the mechanical refactorings answer, plus
four smells that call mainly for pattern-directed refactorings, with each smell listed once. This
index is NAVIGATION ONLY: per smell, a recognize-by cue and a link to its leaf. It deliberately
carries NO candidate refactorings, so the skill must open the smell leaf to confirm the match and see
the smell-to-refactoring map. Scan the recognize-by cues for a fuzzy match, then follow the link to
confirm. A smell that also goes by another name lists it on its leaf.

### Mysterious Name

Recognize by: a name that makes you stop and work out what it refers to, or that points you the wrong way. ([leaf](smells/mysterious-name.md))

### Duplicated Code

Recognize by: the same or nearly-identical code structure appearing in more than one place. ([leaf](smells/duplicated-code.md))

### Long Function

Recognize by: a function long enough that you have to scan it to understand what it does. ([leaf](smells/long-function.md))

### Long Parameter List

Recognize by: a parameter list long enough that callers struggle to get the arguments in the right order. ([leaf](smells/long-parameter-list.md))

### Global Data

Recognize by: data reachable and writable from anywhere in the program, with no single owner. ([leaf](smells/global-data.md))

### Mutable Data

Recognize by: data updated in place, where one update can surprise code elsewhere that shares it. ([leaf](smells/mutable-data.md))

### Divergent Change

Recognize by: one module you keep editing for several unrelated reasons. ([leaf](smells/divergent-change.md))

### Shotgun Surgery

Recognize by: one kind of change forcing many small edits scattered across many modules. ([leaf](smells/shotgun-surgery.md))

### Feature Envy

Recognize by: a function that talks to another module's data far more than to its own. ([leaf](smells/feature-envy.md))

### Data Clumps

Recognize by: the same few data items appearing together in field lists and parameter lists. ([leaf](smells/data-clumps.md))

### Primitive Obsession

Recognize by: bare primitives standing in for concepts that deserve their own type. ([leaf](smells/primitive-obsession.md))

### Repeated Switches

Recognize by: the same switch (or if/else chain) on the same value showing up in several places. ([leaf](smells/repeated-switches.md))

### Loops

Recognize by: a loop, or a reduce or accumulator that buckets items into a Map or object under a key, whose real intent (filter, map, sum, group-by) is buried in bookkeeping. ([leaf](smells/loops.md))

### Lazy Element

Recognize by: a program element that does too little to justify its own existence. ([leaf](smells/lazy-element.md))

### Speculative Generality

Recognize by: machinery built for a flexibility that was anticipated but never needed. ([leaf](smells/speculative-generality.md))

### Temporary Field

Recognize by: a field that only holds a meaningful value some of the time. ([leaf](smells/temporary-field.md))

### Message Chains

Recognize by: a client hopping object-to-object (`a.b().c().d()`) to reach what it wants. ([leaf](smells/message-chains.md))

### Middle Man

Recognize by: a class whose methods mostly just forward to another object. ([leaf](smells/middle-man.md))

### Insider Trading

Recognize by: modules that reach into each other's private detail and trade it back and forth. ([leaf](smells/insider-trading.md))

### Large Class

Recognize by: a class trying to do too much, with too many fields and methods. ([leaf](smells/large-class.md))

### Alternative Classes with Different Interfaces

Recognize by: classes that do interchangeable jobs but expose them through mismatched interfaces. ([leaf](smells/alternative-classes-with-different-interfaces.md))

### Data Class

Recognize by: a class that is all fields and accessors, with no behavior of its own. ([leaf](smells/data-class.md))

### Refused Bequest

Recognize by: a subclass that uses little of what it inherits, or overrides it to do nothing. ([leaf](smells/refused-bequest.md))

### Comments

Recognize by: comments used to explain code that should have been made clear on its own. ([leaf](smells/comments.md))

## Pattern-directed smells

These four smells have no counterpart among the 24 above; their candidate refactorings live mostly in
the pattern-refactorings catalog. Other smells that call for pattern-directed refactorings are the same
smells as ones above and share their leaves.

### Conditional Complexity

Recognize by: branching logic that has grown tangled over time: conditionals that select behavior, layer on optional extras, and drive state changes, all accreting in one place. ([leaf](smells/conditional-complexity.md))

### Indecent Exposure

Recognize by: classes, constructors, or methods that ought to be hidden are publicly reachable, leaking implementation detail callers should never see. ([leaf](smells/indecent-exposure.md))

### Combinatorial Explosion

Recognize by: a pile of near-identical methods or branches that each handle one combination of the same few options: an unnamed mini-language spelled out by hand. ([leaf](smells/combinatorial-explosion.md))

### Oddball Solution

Recognize by: one problem solved one consistent way almost everywhere, but handled differently in a few odd spots. ([leaf](smells/oddball-solution.md))
