# Infinite Monkey Theorem: The Game

An incremental browser game where monkeys type at random, trying to reproduce Shakespeare's works character by character.

## Language

### Typing

**Monkey**:
A typist that repeatedly presses random keys, trying to reproduce the current Work from its beginning.
_Avoid_: Typist, worker, unit

**Work**:
A Shakespeare text that Monkeys try to reproduce (e.g. a sonnet, a play).
_Avoid_: Text, target, book, level

**Keystroke**:
A single key press by a Monkey, compared against the next character of the Work.
_Avoid_: Press, tap, input

**Hit**:
A Keystroke that matches the next expected character of the Work.
_Avoid_: Match, correct, success

**Miss**:
A Keystroke that does not match; it resets the Combo to zero and sends the Monkey's Position back to the start of the Work (or to its Muscle Memory point).
_Avoid_: Error, fail, typo

**Position**:
How far into the Work a Monkey has correctly typed.
_Avoid_: Progress, cursor, index

**Combo**:
The number of consecutive Hits a Monkey has typed since its last Miss.
_Avoid_: Streak, chain

**Buffer**:
The characters of the Work a Monkey has correctly typed up to its Position, as shown on screen.
_Avoid_: Line, output, page

**Keyset**:
The set of keys a Monkey can press: the 26 lowercase letters, space, and punctuation, minus any Auto-typed characters. Letter case is ignored and line breaks count as spaces.
_Avoid_: Alphabet, charset, keyboard

**Keyboard**:
The typing device on a Desk (e.g. Typewriter, Phone), which shapes how the Monkey at that Desk types.
_Avoid_: Device, typewriter (as a generic term)

**Record**:
The furthest Position any Monkey has ever reached in a Work; it is the Work's displayed progress.
_Avoid_: High score, best, progress

**Milestone**:
A reward granted the first time the Record passes a set fraction of the Work.
_Avoid_: Achievement, checkpoint

**Completion**:
The moment a Monkey's Position reaches the end of the Work. Only Monkeys can achieve it, never Player Typing.
_Avoid_: Finish, win, clear

### Typing assists

**Auto-type**:
A category of characters (e.g. punctuation) that Monkeys type correctly without spending a Keystroke or risking a Miss; those keys leave the Keyset.
_Avoid_: Auto-fill, skip

**Ghosting**:
A chance that a Miss is not registered by the keyboard, so the Combo survives.
_Avoid_: Second chance, shield

**Autocorrect**:
A chance that a Miss on a key adjacent to the correct one (on the QWERTY layout) is corrected into a Hit.
_Avoid_: Fat finger, snap

**Muscle Memory**:
A Monkey's ability to fall back only to the start of the current section of the Work (e.g. a line) after a Miss, instead of to its beginning.
_Avoid_: Checkpoint, save point

### Learning

**Letter Mastery**:
A per-letter improvement that raises the chance of a Hit whenever that letter is the next expected character.
_Avoid_: Letter upgrade, letter skill

**Known Word**:
A word Monkeys have completed enough times that they type it with higher Intelligence.
_Avoid_: Learned word, mastered word

**Vocabulary**:
The collection of all Known Words.
_Avoid_: Dictionary, word list

### Monkey stats

**Breed**:
A Monkey's species, chosen at purchase, which shapes its stats (e.g. Capuchin is fast, Orangutan is smart).
_Avoid_: Species, class, type

**Typing Speed**:
How many Keystrokes a Monkey makes per second.
_Avoid_: Speed, rate, APS

**Intelligence**:
How likely a Monkey is to deliberately press the correct key; otherwise it presses a random key, which may still be a Hit by luck.
_Avoid_: Accuracy, skill, IQ

### Economy

**Banana**:
The main currency, earned from Hits and words a Monkey finishes, spent on upgrades and more Monkeys.
_Avoid_: Money, coins, points

**Combo Multiplier**:
The factor applied to a Hit's Banana value, growing with the Monkey's current Combo.
_Avoid_: Streak bonus

**Word Bonus**:
Extra Bananas granted when a Monkey finishes a word, growing with the word's length.
_Avoid_: Word reward

**Desk**:
A slot that one Monkey occupies; the number of Desks caps how many Monkeys the player can own.
_Avoid_: Slot, seat, cap

**Release**:
Removing a Monkey to free its Desk, refunding part of its cost.
_Avoid_: Sell, fire, delete

**Snack**:
A temporary buff bought with Bananas that trades one Monkey stat for another (e.g. Coffee).
_Avoid_: Potion, consumable, boost

**Event**:
A random, time-limited occurrence that rewards or disrupts typing (e.g. Golden Banana, Butterfly).
_Avoid_: Random event, buff

**Golden Banana**:
A clickable Event that appears briefly on screen and grants a burst of Bananas or a temporary multiplier.
_Avoid_: Golden cookie, bonus banana

**Wholesale**:
A Banana upgrade that slows how fast the cost of one family of purchases grows.
_Avoid_: Discount

**Achievement**:
A one-off accomplishment that grants a small permanent multiplier.
_Avoid_: Trophy, badge

### Theatre

**Theatre**:
The system where Published Works are staged to earn passive Bananas and Fame.
_Avoid_: Stage, performance

**Fame**:
A multiplier earned from staging Works in the Theatre.
_Avoid_: Reputation, renown

### Automation

**Zookeeper**:
An automation that performs a purchase or action on the player's behalf (e.g. auto-buying Monkeys).
_Avoid_: Autobuyer, bot, manager

### Prestige

**Publish**:
The optional act, after a Completion, of resetting Bananas, Monkeys and upgrades in exchange for Folios and access to the next Work.
_Avoid_: Prestige, reset, ascend

**Folio**:
The prestige currency, earned by Publishing and spent on permanent upgrades.
_Avoid_: Prestige points

**Patronage**:
Folio upgrades that permanently improve the economy, including slowing cost growth for all purchases.
_Avoid_: Sponsorship

**Canon**:
A planned second prestige layer, beyond Publish, that also resets Folios.
_Avoid_: Super-prestige, rebirth

### Presentation

**Leader**:
The Monkey with the longest current Combo, whose Buffer is always shown.
_Avoid_: Best monkey, top monkey

**Player Typing**:
The player typing the Work on their own keyboard, earning Bananas like a Monkey but never advancing the Record.
_Avoid_: Clicking, manual mode
