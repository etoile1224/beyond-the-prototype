# Assets — where the originals are, and their state

> Originals: <the owner's folder or drive; quote the owner's words with the date>.
> This list is the result of opening that folder on <date>. <What was checked and how — e.g. "Every image was opened. Each video was checked from one middle frame. Audio was not listened to (length and file name only).">
> A file that is not listed below is not treated as an asset of this product.

## 0. Where things sit inside the project

```
<Assets/…>
├── <Art/…>          <what, how many>
├── <Animations/…>   <…>
├── <Audio/…>        <…>
├── <References/>    screen mock-ups — for reference, never shown directly
└── <Derived/>       files made from originals. Originals are not edited
```

| Name inside the project | Original name |
|---|---|
| `<Backgrounds/BG_….png>` | `<the original file name, unchanged>` |
| | |

## 1. <A kind — e.g. character expressions>
<Shared format: size, length, background.>

| File | What it shows | Which item of the design it is |
|---|---|---|
| `<…>` | <what was actually seen> | <the name in the design brief; "not confirmed by the owner" if matched by guess> |
| (none) | | **<in the design, but no file exists>** |

## 2. <A kind — e.g. screen mock-ups>
| File | Which screen | The screen built from it |
|---|---|---|
| | | |

## 3. Still missing for the first build
| Needed | Stand-in used now | Who decides |
|---|---|---|
| <e.g. a greeting expression> | <another expression — stand-in> | Owner |

<!--
RULES
- Originals are copied in, never moved. An original file is never edited or deleted — if it must change, make a new file in the Derived folder.
- Separate what was seen from what was not. An agent cannot hear. Where listening is the only way to know, write "not listened to".
- Every stand-in is listed in section 3. Never swap in a different asset without marking it as a stand-in.
- When the owner names a file, use that file. Do not use another that looks similar.
- When a file is added, removed or renamed, update this document in the same commit.
-->
