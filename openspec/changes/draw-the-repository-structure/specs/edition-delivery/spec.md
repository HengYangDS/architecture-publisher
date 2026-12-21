## ADDED Requirements

### Requirement: The repository's structure page

The plates SHALL set one page of the repository's structure after the plates and before the index, headed by its
title and a lead and bookmarked, and it SHALL be no row of the contents. The page's words SHALL be set in the
model's language.

#### Scenario: The page stands between the plates and the index

- **WHEN** a model whose parts own files is built with a checkout
- **THEN** the repository's structure page follows the last plate and precedes the index, and the contents lists
  no row for it

#### Scenario: No checkout, no page

- **WHEN** a model is built without a checkout, or no part of it owns a file
- **THEN** the plates have no repository's structure page

### Requirement: The marks of the repository's structure page

From the files each part owns at the pin, the page SHALL draw a row for each directory that holds them and a
column for each part that owns files: a bar for the bytes a part places directly in a directory on one scale, the
part's largest directory dark, a line joining the directories a part stands in, and the count of parts in a
directory more than one part places files in.

#### Scenario: A directory shared by two parts

- **WHEN** two parts place files directly in one directory
- **THEN** that directory's row states how many parts do

### Requirement: The repository's structure page fits

The repository's structure page SHALL be refused with `plates_structure_page_too_long` when its rows do not fit the
body at their least pitch, or its columns leave less than the least width for a bar and its number.

#### Scenario: Too many directories

- **WHEN** the directories a model's parts own files in are too many for the body at the least pitch
- **THEN** the build refuses with `plates_structure_page_too_long`
