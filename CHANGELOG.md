# Changelog

## 0.13.1

- Now in Spanish too. This is a machine translation. For Spanish you need Exiled's Toolkit 0.53.1 or later.

## 0.13.0

- New look for the shop, the ban list, the settings window and the Rewards tab, to match the other new windows. Needs Exiled's Toolkit 0.51.0 or newer.
- The shop has a list of categories with a picture and a count for each, and shows your points, today's prices and how many purchases you have left at the top. "Only what I can buy" hides the rest.
- A reward that costs too much says how many points you are missing.
- The ban list shows a picture for each reward, the points you get back, and how many free bans you have left.
- A number you changed in the settings on the rewards screen shows its default.
- Pressing - and then + quickly on a setting now saves both presses.
- Opening the shop, buying from it and searching it are much faster. So is the Rewards tab.
- On the rewards screen, setting descriptions now show in your language.
- Made for Survival Log 1.3.25706.

## 0.12.11

- Made for Survival Log 1.2.24806.
- The Korean, Japanese, Russian and French translations now come with this mod. Before, they came with Exiled's Toolkit. Get Exiled's Toolkit 0.47.0 or later with this version.
- The 14 settings that were still in English in those languages are now translated too.

## 0.12.10

- Made for Survival Log 1.2.24510. Needs Exiled's Toolkit 0.41.0 or newer.
- With a community translation pack, the Rewards tab shows the pack's words too: its name, buttons and labels, and the names of the effects More Rewards adds.
- The Rewards tab says "1 level", "1 reward" and "Cost 1 survival point" where it said "1 levels", "1 rewards" and "Cost 1 survival points".
- The level table reads "To max level: 12 points", with a colon.
- The free refresh reward's level line reads "2 free a day" instead of "2/day", and the supply crate's line says "1 item" for a crate with one item.
- The effect picker's title is CHOOSE WHAT IT GIVES, the same as the button that opens it.
- With one main pool, the "Any day" note says "pool 9102" instead of "pools 9102".
- In Chinese, the supply crate's line no longer shows the English word "items", and the More power and More locks labels use the same words as the rest of the reward editor.

## 0.12.9

- Made for Survival Log 1.2.24510. Needs Exiled's Toolkit 0.38.0 or newer.
- The lottery, ban and refund messages say "1 survival point" where they said "1 survival points".

## 0.12.8

- Made for Survival Log 1.2.24510. Needs Exiled's Toolkit 0.33.0 or newer.
- If you play with a community translation pack, the names and descriptions of the rewards the mod adds or changes now show. Before, you could see text keys in their place.

## 0.12.7

- Fixed: a free reward the game refuses to sell could still pay out its lottery ticket or supply crate.
- Made for Survival Log 1.2.24330.

## 0.12.6

- The extra rewards, the drone part blueprints and Wind Collection show up in the end-of-day rewards again. Survival Log 1.2 changed how the day's rewards are drawn, so the mod now adds them to every day's draw, starting on the same day as before.
- Morale to Gold II now costs 60, since the game doubled the cost of Morale to Gold.
- Careful Budgeting III now takes off another 5%, the same as Careful Budgeting II does now. A run that already has it gets the new number.
- In a Winter save the shop no longer sells the rewards only Autumn saves get, or the rewards that need them, and the other way round.
- Made for Survival Log 1.2.24330.

## 0.12.5

- Made for Survival Log 1.2.24311.
- The shop now uses the same card prices as the rewards screen on difficulties that raise planning prices. Before, it worked them out from the base price.
- The interest limit works with the new game version.
- `ExtraRewards` no longer offers Endurance Drone III, because the game replaced Endurance Drone with Cargo Hold Expansion. A run that already has it still loads, but it does nothing now.
- Scavenger Drone I and II no longer show up with `ExtraRewards` on, because the game turned them off. If you already have them, they still work.
- Iron Defense IV and Deadly Traps IV only show up if you already have level III, because the game no longer offers the lower levels.

## 0.12.4

- Fixed: buying a free reward that can be bought again in the shop gave back the shop's markup, even though you got the reward.
- A buff or effect you change in your rewards file now always beats one with the same ID in the mod's built-in files.
- If writing the rewards into the game fails partway, the mod puts back what it wrote and tries again a second later.
- The mod only watches buffs being added once one of your rewards gives extra buffs.
- Made for Survival Log 1.1.21671.

## 0.12.3

- A new reward you switch off in the rewards file, or every new reward while `Enabled` is off, now stays in the game's tables and is just never offered. Before, a save that owned one lost it on the next load.
- Made for Survival Log 1.1.21671.

## 0.12.2

- Rewards tab: turning `ExtraRewards` on or off now updates the list right away. Before, the tab kept showing the list it had when it first opened, so the extra rewards were missing from it. Unsaved changes on the tab stay.
- Ban Tokens gives its 3 free bans each time you buy it. Before, buying it gave none.
- The free airdrops on days 30, 60 and 100 can be taken once. Before, they came back after every refresh.
- A world that turns on `ExtraRewards` in Customizable Difficulty keeps the extra rewards you bought there when you load it again. Before, they were lost when `ExtraRewards` was off for every other world.
- With `ExtraRewards` off, the extra rewards you already own keep working. No new ones are offered.
- Made for Survival Log 1.1.21271.

## 0.12.1

- Rewards tab: every effect the game's rewards use now has a name, in English and Chinese, with boxes that say what each number does. Before, many of them showed as an unnamed game script with raw numbers.
- Rewards tab: when you pick an effect for WHAT IT GIVES, its page shows what the game's cards say about it, for up to three rewards that use it. When a reward's last level reads differently from its first, that text shows too.
- Rewards tab: an airdrop says what it drops, such as "2 random Snacks", and you can pick what it drops from the list. Before, it read "Group 201" and the list was empty.
- Rewards tab: if a game update adds an effect with no name yet, its boxes are numbered from 1 and show a percent where the game's cards do. HOW IT READS shows "Number 1: -30%" instead of "Number 0 0.3".
- Needs Exiled's Toolkit 0.30.1 or newer.
- Made for Survival Log 1.1.21271.

## 0.12.0

- New setting `ExtraRewards`, off by default. Turn it on for 39 more end-of-day rewards. CONFIG.md lists them all. You can change or turn off each one on the Rewards tab, like the game's rewards. Applies at once.
- The extra rewards include higher levels of the game's rewards, such as Day Planner II and III, Careful Budgeting III and Iron Defense IV. There are also airdrops, Second Wind, Master Gardener, Winter Kit, Night Owl, Siege Prep and a free airdrop on days 30, 60 and 100.
- Seven new kinds of reward: Investor I to III (more interest and a higher limit), Wider Net I to III (1 more card each), Pin Board (1 more lock), Second Opinion (the first refresh each day is free), Ban Tokens (3 free bans), Supply Crate (Tempered Glass and other parts, right away) and Lottery Ticket (0 to 15 survival points).
- With `ExtraRewards` on, Scavenger Drone I and II and the 9 drone part blueprints can show up on the cards. The game has them but never offers them.
- Rewards tab: NEW REWARD has the new kinds of reward, so you can build your own with them. A reward the mod adds while `ExtraRewards` is on says so.
- Made for Survival Log 1.1.21271.

## 0.11.6

- Removed the `CashOut` setting. After the disaster there is no money to spend, so turning survival points into cash did nothing useful. A value you set before is ignored.
- Rewards tab: NEW REWARD no longer offers effects that only work before the disaster, such as starting money, a higher loan limit, discounts when shopping and more time before the disaster. A reward in your file that already uses one keeps it.
- Made for Survival Log 1.1.21271.

## 0.11.5

- New in the rewards file and the Rewards tab: "toDay", the last day a reward can be offered. 0 or left out is no last day.
- New: "anyDay", a weight. The reward also goes in the biggest pool of every day at that weight, so it can come up on any day. A pool you name in "pools" keeps the weight you gave it there.
- New: "alwaysOffered", off unless you set it. The reward takes a card every day it can be offered, until you buy it. Its card comes first, and one card is always left for the day's draw.
- Rewards tab: the DAY DRAW view says which days use each pool and marks each day's biggest pool.
- Rewards tab: the DAY DRAW view counts your `OptionCount`. It said only the first 3 cards show. With more cards a day, More Rewards draws the rest from the same pools, more from a pool that draws more, and the test draw shows all of them.
- Made for Survival Log 1.1.21271.

## 0.11.4

- Rewards tab: each effect's column in the levels table says "this level", since that number is what one level adds. IN TOTAL is what the player has with the levels below it.
- Rewards tab: a new effect starts at the same number on every level. Better solar panels started at 20%, 30% and 40%, which gave 90% at level III.
- Rewards tab: the card text the editor writes says what the player has in total from level II on, such as "In total: +30%." A reward whose text the editor wrote gets the totals the next time you change it and save.
- Rewards tab: the totals follow how the game counts each effect. Discounts on short-life supplies and on big items multiply, so two levels of 10% off make 19% off. Furniture and settlement discounts add up. Start with a skill level counts only the highest level. The note under the levels table says so.
- Rewards tab: Higher loan limit and Backpack keeps food longer give a raise per level, such as +300 to the loan limit, and add up like the rest.
- Wind Collection II and III say what the levels so far give together: +30% and +45%.
- Now needs Exiled's Toolkit 0.29.0 or newer.
- Made for Survival Log 1.1.21271.

## 0.11.3

- Mod Manager's Conflicts tab can now see what More Rewards changes in the game, like the rewards it adds to the reward pools, the refresh cost and the interest cap, so it can show when another mod changes the same things.
- Made for Survival Log 1.1.21271.

## 0.11.2

- Rewards tab: the levels table shows what each level gives in total. Each level of a reward adds to the ones before it, and many of the game's cards only say what that one level adds. Sunlight Collection read 15% on every level, when all three together give 45%.
- Rewards tab: the Better wind turbines effect now starts at 15% on every level, like the wind rewards, so level III gives 45% in total. It started at 15%, 30% and 45%, which added up to 90%.
- Now needs Exiled's Toolkit 0.28.1 or newer.
- Made for Survival Log 1.1.21271.

## 0.11.1

- Rewards tab: a reward you have not changed shows each of its levels, with what it costs and what it does. Click a level to see its card.
- Fixed: the Rewards tab showed the game's rewards by their text keys (Talent_Name_31641) instead of their names and descriptions.
- Fixed: the Rewards tab had the first of all rewards open next to an empty list of your changes.
- Now needs Exiled's Toolkit 0.27.0 or newer.
- Made for Survival Log 1.1.21271.

## 0.11.0

- Rewards tab: a search box finds rewards by name, description or number, in English or Chinese. Enter opens the first one found, Up and Down move through the list and Esc clears the search.
- Rewards tab: ADD TO A POOL opens a list you can search by pool number or by a reward in it, and it shows what each pool holds. Up and Down move, Enter adds the pool and Esc closes the list.
- Rewards tab: the card shows the level you are editing the way the game shows it, and a reward with levels says that each level is its own reward in the game.
- Rewards tab: the list and the editor fit the window, so nothing hides under the Mod Manager's buttons. A new or copied reward opens with the list scrolled to it, and the editor starts at the top when you pick another reward.
- Rewards tab: the rules and pools are easier to read. The ID boxes say how to fill them, and each pool says how many rewards it holds and which days draw from it.
- Rewards tab: SAVE lights up as soon as you start typing a number or an ID.
- Fixed: after you typed a number or an ID, the next click did nothing, so clicking SAVE right away did not save.
- Fixed: Tab after typing a number lost the cursor. It moves to the next box now.
- Fixed: 75 of the game's rewards were missing from the Rewards tab, and the rewards file got their levels wrong.
- Fixed: the example in the rewards file showed Small Solar Boost as changed in the Rewards tab. The example is now a comment. An older file keeps the old example until you remove the example or delete the file.
- Now needs Exiled's Toolkit 0.26.0 or newer.
- Made for Survival Log 1.1.21271.

## 0.10.2

- Fixed: the Rewards tab never showed up on the mod's page in the Mod Manager, and the log filled with "rewards tab: ...noscript" lines.
- Made for Survival Log 1.1.21271.

## 0.10.1

- The Rewards tab now uses the reward editor in Exiled's Toolkit, the same one New Loop Plus uses. It works as before.
- Now needs Exiled's Toolkit 0.24.0 or newer.
- Made for Survival Log 1.1.21271.

## 0.10.0

- Rewards tab: each reward now has its rules. Pick the first day it can be offered, whether it comes up in any run or only in Endless Mode, and which characters get it. Tick "Can be offered and bought again" to let it come back after you own it, and set how many times its effect stacks.
- Rewards tab: remove a game reward's top levels with the x on the last level, and those levels are never offered. + LEVEL puts them back.
- Rewards tab: the new DAY DRAW view shows each day's pools, in the order the game draws from them, and how many rewards each one adds. Change the amounts, add or remove pools, move them up or down, click a pool to see what is in it and how likely each reward is, and click DRAW for a test draw.
- Rewards file: new keys "fromDay" and "layers" on a reward, and "IsReget", "EndlessMode" and "PlayerSelectId" in its "fields". A new "days" list changes the day table. A game reward whose "levels" list is shorter than the game's switches off the levels above it.
- Made for Survival Log 1.1.21271.

## 0.9.0

- Rewards tab: with the Mod Manager 0.7.0 or newer, More Rewards' page gets a Rewards tab that edits the rewards file for you. Change what any reward costs, its levels, its numbers, its pools and its text, or build your own. SAVE writes the file and the changes apply at once.
- A reward in the rewards file can now have several levels, and each level can give more than one effect.
- The wind rewards are always there when Wind Power 0.9.3 or newer is installed. The `WindCards` setting is gone.
- The wind rewards now show a wind turbine icon.
- Made for Survival Log 1.1.21271.

## 0.8.0

- Your own rewards: `BepInEx\config\MoreRewards.Rewards.json` adds new end-of-day rewards or changes the game's (cost, name, description, needs, pools and what they give). It is written the first time the game starts, with notes and one example that is switched off, so nothing changes until you edit it.
- Wind rewards for Wind Power 0.9.3 or newer: Wind Collection I, II and III, built like Sunlight Collection, each giving wind turbines 15% more power. Turn them on with `WindCards`, which is off by default.
- Made for Survival Log 1.1.21271.

## 0.7.9

- Leaving a number box in the settings blank no longer sets it to the lowest value. A blank box, or one with no number in it, now goes back to what the setting is, and a number past the limit shows the limit instead.
- Made for Survival Log 1.1.20719.

## 0.7.8

- Clearer wording in the settings, the shop and the rewards screen footer.
- Made for Survival Log 1.1.20719.

## 0.7.7

- The interest cap now only looks for the two numbers it changes in the code that pays interest when a day ends, so after a game update it can't change some other part of the game by mistake.
- Made for Survival Log 1.1.20719.

## 0.7.6

- Now needs Exiled's Toolkit 0.20.0 or newer.
- Made for Survival Log 1.1.20719.

## 0.7.5

- Now uses Exiled's Toolkit for its shared parts, so it needs Exiled's Toolkit 0.19.0 or newer.
- Made for Survival Log 1.1.20719.

## 0.7.4

- `InterestRate` and `MaxInterest` now default to 0, which keeps the game's rate of 5% and limit of 10. The mod no longer changes interest until you set them. A value you already saved is kept.
- Made for Survival Log 1.1.20719.

## 0.7.3

- Fixed: without Exiled's Toolkit, turning `Enabled` off from the rewards screen's Settings left the interest line and a Settings button that did nothing on the rewards screen, that day and on later days.
- Made for Survival Log 1.1.20719.

## 0.7.2

- MaxInterest keeps working after a game update that only moves the game's code around, so most updates no longer break it.
- When a game update does break MaxInterest, Mod Manager now shows More Rewards in red, and the log says why.
- Made for Survival Log 1.1.20719.

## 0.7.1

- Fixed: MaxInterest did nothing on Survival Log 1.1.20719, so interest stopped at the game's 10 survival points a day whatever the setting.
- Made for Survival Log 1.1.20719.

## 0.7.0

- Each world can keep its own reward settings: `OptionCount`, `RefreshCost`, `InterestRate`, `MaxInterest`, `MaxLocked`, `NoRepeatOnRefresh`, `BanButton`, `BanCost`, `BanWholeLine`, `UnbanRefund`, `CashOut`, `ShopEnabled`, `ShopMarkup`, `ShopIncrease`, `ShopReset`, `ShopPerDay` and `ShopLocked`. With Exiled's Toolkit 0.17.0 or newer, pick them for a new world in Customizable Difficulty, or change them for the world you are playing on the Mod Manager's Mods screen. `Enabled`, `Labels`, `ShopUnavailable` and `UiScale` stay the same for every world.
- `Enabled` now takes effect at once. Turning it off brings back the game's rewards, refresh cost and interest, and takes the mod's buttons, labels and lock count off the rewards screen. Turning it on again puts them back.
- Made for Survival Log 1.1.20151.

## 0.6.3

- Fixed: MaxInterest did nothing on Survival Log 1.1.20151, so interest stopped at the game's 10 survival points a day whatever the setting.
- Made for Survival Log 1.1.20151.

## 0.6.2

- Fixed: typing into the shop search box and the number boxes in the settings did nothing.
- Fixed: the shop's close button was drawn as a plain box.
- Made for Survival Log 1.1.20151.

## 0.6.1

- Fixed: on Survival Log 1.1.20151 the shop could not list or sell rewards.
- Made for Survival Log 1.1.20151.

## 0.6.0

- New: `UiScale` under Interface sets a size for More Rewards's windows alone, from 75% to 200%, whatever Exiled's Toolkit's UI size is. At 0, the default, they follow the Toolkit's. Needs Exiled's Toolkit 0.11.0 or newer.
- Made for Survival Log 1.1.19611.

## 0.5.3

- The shop, the ban list, the settings and the pop-up messages can be drawn bigger or smaller with the UI size setting of Exiled's Toolkit 0.10.0 or newer. A change shows at once, and each window only grows as far as it still fits on the screen.
- The buttons and labels on the cards and in the footer keep the game's size, like the game's buttons around them.
- Made for Survival Log 1.1.19611.

## 0.5.2

- Fixed: a short stutter when the rewards screen or the shop opened.
- More Rewards now does much less work while you play, so the game runs smoother with it on.
- Made for Survival Log 1.1.19611.

## 0.5.1

- A 「Bans」 button in the footer lists this run's bans. Removing one lets its rewards be offered again and gives back part of what the ban cost (`UnbanRefund`, 50% by default). A ban made with `BanWholeLine` comes off as one.
- A 「Settings」 button in the footer changes every More Rewards setting right on the rewards screen. Every setting except `Enabled` takes effect at once, with or without Exiled's Toolkit.
- `MaxInterest` works again on Survival Log 1.1.19611. Since that update the game's cap of 10 applied whatever it was set to. It now also takes effect at once instead of at the next game start.
- The 「Not interested」 button and its `NotInterested` setting are gone. Use 「Ban」 instead, and remove the ban from the list when you want the reward back.
- Card labels now read how long each reward lasts from the game's data: 「PERMANENT」, 「ONE-TIME」, or how long it lasts, such as 「3 DAYS」. Some labels were wrong before.
- The shop can be filtered by how long a reward lasts: 「Permanent」, 「One-time」 or 「Temporary」, next to the categories.
- The footer's 「Interest tomorrow」 line no longer gets cut off.
- The shop's defaults are now 2 purchases a day (`ShopPerDay`) and rewards can be bought before the one they need (`ShopLocked`). A setting you already saved keeps its value.
- Made for Survival Log 1.1.19611.

## 0.5.0

- Lock more than one reward. `MaxLocked` sets how many. Locked rewards stay through a refresh and are still there the next day. The footer shows how many locks are in use.
- A 「Not interested」 button on each card swaps it for another reward and keeps it away for the rest of the day.
- A 「Ban」 button on each card swaps it out and keeps it away for the rest of the run. `BanCost` sets its price in survival points, and `BanWholeLine` bans every level of the same reward.
- Each card says whether its reward is permanent or one-time (`Labels`).
- `NoRepeatOnRefresh` makes a refresh show rewards you have not seen yet that day.
- The footer shows the interest you will get tomorrow.
- `CashOut` turns the survival points left when you leave the rewards screen into cash.
- An optional shop (`ShopEnabled`, off by default): search every reward you can get, sorted by category, and buy it for survival points. Shop prices are above card prices (`ShopMarkup`) and go up with each purchase (`ShopIncrease`) until they reset (`ShopReset`). Rewards you cannot buy now are greyed out with the reason, or hidden (`ShopUnavailable`). `ShopPerDay` limits how many purchases you can make a day, and `ShopLocked` lets you buy a reward before the one it needs, at double the price.
- With Exiled's Toolkit, every new setting can be changed on the Mods screen without a restart.
- Made for Survival Log 1.1.19131.

## 0.4.2

- After a game update, a hook that can no longer be placed is logged as an error, so the Mod Manager can mark the mod as maybe needing an update.
- Made for Survival Log 1.1.19131.

## 0.4.1

- Works with Survival Log 1.1.19131. That game update added card pinning and the extra rewards stopped showing. They show again, and a pinned card stays among the choices.
- The higher interest cap (MaxInterest) works again. Since that game update the game's cap of 10 had applied.

## 0.4.0

- The Mods screen links this changelog.
- On the Mods screen, settings that only matter while another setting is on stay hidden until it is.
- OptionCount, RefreshCost and InterestRate can be changed on the Mod Manager's Mods screen without a restart. Enabled and MaxInterest take effect at the next game start.
- The Mods screen shows the mod's name, description, category and links.
- Exiled's Toolkit 0.4.0 or newer is optional. With it, settings changed on the Mods screen take effect without a restart. Without it, they take effect at the next game start.

## 0.3.0

First public release. Choose from more rewards when each day ends, up to 20 instead of 3, with a refresh cost that scales to match, and earn 10% daily interest on your survival points instead of 5%.
