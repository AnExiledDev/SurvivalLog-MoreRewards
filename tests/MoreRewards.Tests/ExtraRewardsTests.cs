using System.Text.Json;
using MoreRewards.Core;
using Xunit;

namespace MoreRewards.Tests;

public class ExtraRewardsTests
{
    private const int FirstId = 39010;
    private const int LastId = 39099;
    private const int TemperedGlass = 20312;

    /// <summary>Endurance Drone III, retired once 1.2.24311 turned the game's Endurance Drone into Cargo Hold Expansion.</summary>
    internal const int EnduranceDroneThree = 39023;

    internal static RewardFile Extra() => RewardFile.Parse(RewardFileTests.Resource("MoreRewards.extra-rewards.json"));

    [Fact]
    public void The_extra_rewards_file_reads_with_no_problems()
    {
        var file = Extra();

        Assert.Empty(file.Problems);
        Assert.NotEmpty(file.Rewards);
    }

    [Fact]
    public void Every_new_extra_reward_copies_a_game_reward_and_uses_only_its_own_id_range()
    {
        var made = Extra().Rewards.Where(reward => reward.CopyFrom != null).ToList();

        Assert.NotEmpty(made);
        Assert.All(made.SelectMany(reward => reward.Ids), id => Assert.InRange(id, FirstId, LastId));
    }

    /// <summary>An entry for a game reward only puts it in the draw, so ExtraRewards never changes what the game's rewards do.</summary>
    [Fact]
    public void An_extra_entry_for_a_game_reward_only_puts_it_in_the_draw()
    {
        var game = Extra().Rewards.Where(reward => reward.CopyFrom == null).ToList();

        Assert.NotEmpty(game);
        Assert.All(game, reward =>
        {
            Assert.InRange(reward.Id, 30000, FirstId - 1);
            Assert.True(reward.AnyDay > 0 || reward.Pools.Count > 0, $"reward {reward.Id} is in no pool");
            Assert.Empty(reward.Gives);
            Assert.Empty(reward.Fields);
            Assert.Null(reward.Levels);
            Assert.Null(reward.Name);
            Assert.Null(reward.Cost);
        });
    }

    // Before 1.2 the blueprints sat in pools the game drew from day 24 on. The last one also needs day 60 in the game's
    // table, which a fromDay would overwrite.
    [Fact]
    public void The_drone_part_blueprints_wait_until_day_24_and_the_last_keeps_the_game_day()
    {
        var blueprints = Extra().Rewards.Where(reward => reward.CopyFrom == null).ToDictionary(reward => reward.Id);

        Assert.Equal(Enumerable.Range(31442, 9), blueprints.Keys.Order());
        Assert.All(Enumerable.Range(31442, 8), id => Assert.Equal(24, blueprints[id].FromDay));
        Assert.Null(blueprints[31450].FromDay);
    }

    // Before 1.2 the extra rewards sat in the pools the game draws from day 20, 24 and 60 on. Since 1.2 the game draws
    // its main pool from day 1, so each one names its first day.
    [Fact]
    public void Every_new_extra_reward_in_the_draw_waits_until_day_20_or_later()
    {
        var drawn = Extra().Rewards.Where(reward => reward.Enabled && reward.CopyFrom != null && (reward.AnyDay > 0 || reward.Pools.Count > 0)).ToList();

        Assert.NotEmpty(drawn);
        Assert.All(drawn, reward => Assert.True(reward.FromDay >= 20, $"reward {reward.Id} can be offered from day {reward.FromDay ?? 1}"));
    }

    [Fact]
    public void Every_extra_reward_has_english_and_chinese_text_on_every_level()
    {
        foreach (var reward in Extra().Rewards.Where(reward => reward.CopyFrom != null))
        {
            var texts = reward.Levels == null
                ? new[] { reward.Name, reward.Description }
                : reward.Levels.SelectMany(level => new[] { level.Name ?? reward.Name, level.Description ?? reward.Description });

            Assert.All(texts, text =>
            {
                Assert.NotNull(text);
                Assert.False(string.IsNullOrWhiteSpace(text.En), $"reward {reward.Id} has no English text");
                Assert.False(string.IsNullOrWhiteSpace(text.Zh), $"reward {reward.Id} has no Chinese text");
                Assert.NotEqual(text.En, text.Zh);
            });
        }
    }

    [Fact]
    public void The_supply_crate_gives_tempered_glass()
    {
        var crate = Assert.Single(Extra().Rewards, reward => reward.Gives.Any(give => give.Effect == RewardPlan.MrPrefix + RewardPlan.SupplyCrate));
        var give = crate.Gives.Single();
        var items = Assert.IsType<FieldValue.Numbers>(give.Fields.Single(set => set.Field == RewardPlan.ItemsField).Value).Values;
        var counts = Assert.IsType<FieldValue.Numbers>(give.Fields.Single(set => set.Field == RewardPlan.CountsField).Value).Values;

        Assert.Contains(TemperedGlass, items);
        Assert.Equal(items.Count, counts.Count);
        Assert.All(counts, count => Assert.True(count > 0));
    }

    // With ExtraRewards off, a save that owns an extra reward must still find its row, so the new rewards stay in the
    // tables. They must not show up on a card or in the shop, and the game's rewards stay as they are.
    [Fact]
    public void Unoffered_extras_keep_every_new_reward_but_offer_none()
    {
        var extra = Extra();
        var unoffered = extra.Unoffered();

        Assert.Equal(extra.Rewards.Where(reward => reward.CopyFrom != null).Select(reward => reward.Id), unoffered.Rewards.Select(reward => reward.Id));
        Assert.Empty(unoffered.Days);
        Assert.All(unoffered.Rewards, reward =>
        {
            Assert.Empty(reward.Pools);
            Assert.Null(reward.AnyDay);
            Assert.False(reward.AlwaysOffered);
            Assert.All(reward.Levels ?? Array.Empty<LevelEntry>(), level => Assert.Null(level.Pools));
            Assert.Equal(new FieldValue.Number(0), reward.Fields.Last(set => set.Field == "Available").Value);
            Assert.All(reward.Levels ?? Array.Empty<LevelEntry>(), level => Assert.Equal(new FieldValue.Number(0), level.Fields.Last(set => set.Field == "Available").Value));
        });
    }

    // A save that bought Endurance Drone III must still find its row, but the game's Endurance Drone it builds on is
    // gone, so the reward is switched off, in no pool, and gives nothing.
    [Fact]
    public void Endurance_drone_three_is_retired_and_gives_nothing()
    {
        var drone = Assert.Single(Extra().Rewards, reward => reward.Id == EnduranceDroneThree);

        Assert.False(drone.Enabled);
        Assert.NotNull(drone.CopyFrom);
        Assert.Empty(drone.Gives);
        Assert.Empty(drone.Pools);
        Assert.Null(drone.AnyDay);
        Assert.False(drone.AlwaysOffered);
    }

    [Fact]
    public void Each_more_rewards_effect_the_mod_offers_has_a_card()
    {
        var given = Extra().Rewards.SelectMany(reward => reward.Gives).Select(give => give.Effect).ToHashSet();

        foreach (var effect in new[] { RewardPlan.Investor, RewardPlan.MoreCards, RewardPlan.MoreLocks, RewardPlan.FreeRefresh, RewardPlan.BanTokens, RewardPlan.SupplyCrate, RewardPlan.Lottery })
        {
            Assert.Contains(RewardPlan.MrPrefix + effect, given);
        }
    }
}

/// <summary>
/// Builds the extra rewards against the game's tables, from the Data Dump in game-ref, so a reward that copies a
/// row the game no longer has, or runs a script it dropped, fails here after a game update instead of in a player's game.
/// </summary>
[Trait("Category", "GameBuild")]
public class ExtraRewardsGameTests
{
    [Fact]
    public void The_extra_rewards_build_against_the_game_tables_with_no_problems()
    {
        var plan = RewardPlan.Build(ExtraRewardsTests.Extra(), DumpTables.Load());

        Assert.Empty(plan.Problems);
    }

    [Fact]
    public void The_extra_and_wind_rewards_build_together_with_no_problems()
    {
        var wind = RewardFile.Parse(RewardFileTests.Resource("MoreRewards.wind-rewards.json"));
        var plan = RewardPlan.Build(ExtraRewardsTests.Extra().Over(wind), DumpTables.Load());

        Assert.Empty(plan.Problems);
    }

    // 1.2 moved every reward to new pools and stopped drawing the old ones, which left the extra and wind rewards in
    // pools no day uses. The game keeps only the first 3 cards of a day's draw (GetRandomSurvivalPlanIds), so a pool
    // counts as drawn when it starts inside those 3 on some day.
    [Fact]
    public void Every_offered_extra_and_wind_reward_goes_in_a_pool_the_game_draws()
    {
        var file = ExtraRewardsTests.Extra().Over(RewardFile.Parse(RewardFileTests.Resource("MoreRewards.wind-rewards.json")));
        var tables = DumpTables.Load();
        var plan = RewardPlan.Build(file, tables);
        var drawn = tables.GameDays().SelectMany(DrawnPools).ToHashSet();
        var offered = file.Rewards.Where(reward => reward.Enabled && (reward.AnyDay > 0 || reward.Pools.Count > 0)).SelectMany(reward => reward.Ids).ToList();

        Assert.NotEmpty(offered);
        Assert.All(plan.Pools, edit => Assert.Contains(edit.Pool, drawn));
        Assert.All(offered, id => Assert.Contains(plan.Pools, edit => edit.Reward == id));
    }

    // A level the mod adds on top of a game reward costs at least what the game's top level costs. 1.2 doubled
    // Morale to Gold to 48, which left Morale to Gold II at 30, cheaper than the level it needs.
    [Fact]
    public void No_higher_level_costs_less_than_the_game_level_it_needs()
    {
        var tables = DumpTables.Load();
        var higher = ExtraRewardsTests.Extra().Rewards.Where(reward => reward.Enabled && reward.CopyFrom is { } copy && reward.Needs is [var need] && need == copy).ToList();

        Assert.NotEmpty(higher);
        Assert.All(higher, reward =>
        {
            var cost = reward.Levels?[0].Cost ?? reward.Cost;

            Assert.True(cost >= tables.Cost(reward.CopyFrom!.Value), $"reward {reward.Id} costs {cost}, less than {tables.Cost(reward.CopyFrom!.Value)} for {reward.CopyFrom}");
        });
    }

    // Careful Budgeting III adds the same discount again, as the header of extra-rewards.json says the higher levels
    // do. 1.2 cut Careful Budgeting II from 8% to 5%.
    [Fact]
    public void Careful_budgeting_three_adds_the_discount_careful_budgeting_two_gives()
    {
        const int carefulBudgetingTwo = 30242;
        const int carefulBudgetingThree = 39017;
        var tables = DumpTables.Load();
        var three = Assert.Single(ExtraRewardsTests.Extra().Rewards, reward => reward.Id == carefulBudgetingThree);
        var give = Assert.Single(three.Gives);
        var discount = Assert.IsType<FieldValue.Number>(give.Fields.Single(set => set.Field == "FloatValue0").Value).Value;

        Assert.Equal(carefulBudgetingTwo, three.CopyFrom);
        Assert.Equal(tables.EffectNumber(carefulBudgetingTwo, "FloatValue0"), discount, 6);
    }

    // The wind rewards are built like Sunlight Collection I, II and III, so each level is drawn from the pools the game
    // draws the same Sunlight level from, at the same weight.
    [Fact]
    public void Each_wind_level_is_drawn_from_the_pools_of_its_sunlight_level()
    {
        const int sunlightOne = 31271;
        const int windOne = 39001;
        var tables = DumpTables.Load();
        var plan = RewardPlan.Build(RewardFile.Parse(RewardFileTests.Resource("MoreRewards.wind-rewards.json")), tables);
        var drawn = tables.GameDays().SelectMany(DrawnPools).ToHashSet();

        Assert.Empty(plan.Problems);

        for (var level = 0; level < 3; level++)
        {
            var sunlight = tables.PoolsHolding(sunlightOne + level).Where(pool => drawn.Contains(pool.Group)).OrderBy(pool => pool.Group).ToList();
            var wind = plan.Pools.Where(edit => edit.Reward == windOne + level).Select(edit => new PoolEntry(edit.Pool, edit.Weight)).OrderBy(pool => pool.Group).ToList();

            Assert.NotEmpty(sunlight);
            Assert.Equal(sunlight, wind);
        }
    }

    private static IEnumerable<int> DrawnPools(DayEntry day)
    {
        const int gameCards = 3;
        var before = 0;

        foreach (var pool in day.Pools)
        {
            if (pool.Amount > 0 && before < gameCards) yield return pool.Pool;

            before += pool.Amount;
        }
    }

    [Fact]
    public void Unoffered_extras_build_switched_off_and_in_no_pool()
    {
        var unoffered = ExtraRewardsTests.Extra().Unoffered();
        var plan = RewardPlan.Build(unoffered, DumpTables.Load());

        Assert.Empty(plan.Problems);
        Assert.Empty(plan.Pools);
        Assert.Empty(plan.AlwaysOffered);

        foreach (var id in unoffered.Rewards.SelectMany(reward => reward.Ids))
        {
            var row = plan.Rows.Last(edit => edit.Table == Table.Reward && edit.Id == id);

            Assert.Equal(new FieldValue.Number(0), row.Fields.Last(set => set.Field == "Available").Value);
        }
    }

    // In 1.2.24311 the reward Endurance Drone III copies (31302) became Cargo Hold Expansion II, with no buff. The retired
    // reward still gets its row, switched off, in no pool and with no buff of its own, so nothing copies the missing buff.
    [Fact]
    public void Endurance_drone_three_builds_switched_off_in_no_pool_and_with_no_buff()
    {
        var plan = RewardPlan.Build(ExtraRewardsTests.Extra(), DumpTables.Load());
        var id = ExtraRewardsTests.EnduranceDroneThree;
        var row = plan.Rows.Last(edit => edit.Table == Table.Reward && edit.Id == id);

        Assert.Equal(new FieldValue.Number(0), row.Fields.Last(set => set.Field == "Available").Value);
        Assert.DoesNotContain(row.Fields, set => set.Field == "BuffID");
        Assert.DoesNotContain(plan.Pools, pool => pool.Reward == id);
        Assert.DoesNotContain(plan.AlwaysOffered, offered => offered == id);
        Assert.DoesNotContain(plan.Rows, edit => edit.Table == Table.Buff && edit.Id == RewardPlan.BuffOf(id));
    }

    // Ban Tokens can be bought again, so the game never counts it as owned. Its bans are paid out when it is bought.
    [Fact]
    public void Ban_tokens_can_be_bought_again_and_pay_three_free_bans()
    {
        var extra = ExtraRewardsTests.Extra();
        var tokens = Assert.Single(extra.Rewards, reward => reward.Gives.Any(give => give.Effect == RewardPlan.MrPrefix + RewardPlan.BanTokens));
        var plan = RewardPlan.Build(extra, DumpTables.Load());

        Assert.Equal(new FieldValue.Flag(true), tokens.Fields.Last(set => set.Field == "IsReget").Value);
        Assert.Equal(3, Payouts.BanTokensOf(plan.Grants, tokens.Id));
    }

    /// <summary>The game's tables as the Data Dump wrote them, answering the way the mod's live tables do.</summary>
    private sealed class DumpTables : IRewardTables
    {
        private const int RewardType = 2;

        private readonly Dictionary<int, JsonElement> _talents;
        private readonly Dictionary<int, JsonElement> _buffRows;
        private readonly HashSet<int> _buffs;
        private readonly Dictionary<int, JsonElement> _effects;
        private readonly Dictionary<int, JsonElement> _conditions;
        private readonly Dictionary<int, JsonElement> _groups;
        private readonly Dictionary<int, int> _pools;
        private readonly List<DayEntry> _days;

        private DumpTables(Func<string, Dictionary<int, JsonElement>> table)
        {
            _talents = table("Config_Talent");
            _buffRows = table("Config_Buff");
            _buffs = _buffRows.Keys.ToHashSet();
            _effects = table("Config_Effect");
            _conditions = table("Config_ConditionSet");
            _groups = table("Config_RandomGroup");
            _pools = _groups.ToDictionary(pool => pool.Key, pool => Ints(pool.Value, "IdList").Count);
            _days = Rows("Config_DailyRandom").Select(Day).ToList();
        }

        public static DumpTables Load() => new(name => Rows(name).ToDictionary(row => row.GetProperty("ID").GetInt32()));

        public bool IsReward(int id) => _talents.TryGetValue(id, out var row) && row.GetProperty("Type").GetInt32() == RewardType;

        public bool HasTalent(int id) => _talents.ContainsKey(id);

        public bool HasBuff(int id) => _buffs.Contains(id);

        public bool HasEffect(int id) => _effects.ContainsKey(id);

        public bool HasCondition(int id) => _conditions.ContainsKey(id);

        public bool HasDay(int day) => _days.Any(entry => entry.Day == day);

        public bool HasPool(int id) => _pools.ContainsKey(id);

        public int RewardBuff(int id) => _talents.TryGetValue(id, out var row) && row.TryGetProperty("BuffID", out var buff) ? buff.GetInt32() : 0;

        public int RewardCondition(int id) =>
            _talents.TryGetValue(id, out var row) && row.TryGetProperty("ConditionSetId", out var set) && _conditions.ContainsKey(set.GetInt32()) ? set.GetInt32() : 0;

        public int BlankCondition() => _conditions.Where(entry => IsBlank(entry.Value)).Select(entry => entry.Key).DefaultIfEmpty(0).Min();

        public int? EffectRunning(string script) =>
            _effects.Where(entry => entry.Value.TryGetProperty("ConfigName", out var name) && name.GetString() == script).Select(entry => (int?)entry.Key).Min();

        public int NextTier(int id)
        {
            var next = id + 1;
            var condition = RewardCondition(next);

            return IsReward(next) && condition != 0 && Ints(_conditions[condition], "TalentNeed").Contains(id) ? next : 0;
        }

        public IReadOnlyList<DayEntry> GameDays() => _days;

        /// <summary>Each pool that holds the reward, with the reward's weight there.</summary>
        public IEnumerable<PoolEntry> PoolsHolding(int id) =>
            _groups.SelectMany(group => Ints(group.Value, "IdList").Select((held, i) => (held, i)).Where(pair => pair.held == id)
                .Select(pair => new PoolEntry(group.Key, Ints(group.Value, "CountList")[pair.i])));

        /// <summary>The Survival Points a game reward costs.</summary>
        public int Cost(int id) => _talents[id].GetProperty("LvUpCost").GetInt32();

        /// <summary>A number field of the first effect on a game reward's buff.</summary>
        public double EffectNumber(int id, string field)
        {
            var buff = RewardBuff(id);
            var effects = _buffRows[buff].GetProperty("EffectConfigId");
            var effect = effects.ValueKind == JsonValueKind.Array ? effects[0].GetInt32() : effects.GetInt32();

            return _effects[effect].GetProperty(field).GetDouble();
        }

        public int PoolSize(int pool) => _pools.TryGetValue(pool, out var size) ? size : 0;

        private static IEnumerable<JsonElement> Rows(string table) =>
            File.ReadLines(DataDump(table + ".jsonl")).Where(line => line.Length > 0).Select(line => JsonDocument.Parse(line).RootElement.Clone());

        private static DayEntry Day(JsonElement row)
        {
            var pools = Ints(row, "RandomPlanID");
            var amounts = Ints(row, "RandomAmount");

            return new DayEntry(row.GetProperty("Day").GetInt32(), pools.Select((pool, i) => new DayPool(pool, i < amounts.Count ? amounts[i] : 0)).ToList());
        }

        private static List<int> Ints(JsonElement row, string field) =>
            row.TryGetProperty(field, out var list) && list.ValueKind == JsonValueKind.Array ? list.EnumerateArray().Select(value => value.GetInt32()).ToList() : new List<int>();

        /// <summary>A condition set that asks for nothing: every field but its ID and Source is empty.</summary>
        private static bool IsBlank(JsonElement row) =>
            row.EnumerateObject().Where(field => field.Name is not ("ID" or "Source")).All(field => field.Value.ValueKind switch
            {
                JsonValueKind.Number => field.Value.GetDouble() == 0,
                JsonValueKind.String => field.Value.GetString()!.Length == 0,
                JsonValueKind.Array => field.Value.GetArrayLength() == 0,
                JsonValueKind.False or JsonValueKind.Null => true,
                _ => false,
            });

        private static string DataDump(string file)
        {
            for (var dir = new DirectoryInfo(AppContext.BaseDirectory); dir != null; dir = dir.Parent)
            {
                var path = Path.Combine(dir.FullName, "game-ref", "BepInEx", "data-dump", file);

                if (File.Exists(path)) return path;
            }

            throw new FileNotFoundException($"no game-ref/BepInEx/data-dump/{file} above the tests; run tools/refresh-game-ref.sh");
        }
    }
}
