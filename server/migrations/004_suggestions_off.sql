-- "Open to being suggested" is off unless someone switches it on. The feature it describes
-- is not built yet, so nobody has chosen it.
alter table people alter column open_to_suggestions set default false;
update people set open_to_suggestions = false;
