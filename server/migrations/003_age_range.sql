-- People give an age range instead of a date of birth. A range is enough to match people
-- and show on a profile, and it is less personal. Every range starts at 18 or over.
alter table people add column age_range text check (age_range in ('18-25', '26-30', '31-35', '36-40', '41-45', '46-50', '51-55', '56-60', '61-65', '66-70', '71+'));
