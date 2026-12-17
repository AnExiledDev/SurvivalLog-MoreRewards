using MoreRewards.Core;
using Xunit;

namespace MoreRewards.Tests;

// Since 1.2.24311 the game keeps some rewards out of a save by its kind: winter saves never get the autumn-only cards
// and autumn saves never get the winter-only ones (GameKey.IsPlanCardBlockedForCurrentSave). The shop sells a reward
// early when only its needs are missing, which skips the game's check, so the shop asks about the save itself.
public class SaveBlockTests
{
    private const int Autumn = 31273;

    private static readonly Dictionary<int, IReadOnlyList<int>> Needs = new()
    {
        [2] = new[] { Autumn },
        [3] = new[] { 2 },
        [5] = new[] { 4 },
        [7] = new[] { 8 },
        [8] = new[] { 7 },
    };

    private static bool KeepsOutAutumn(int id) => id == Autumn;

    [Fact]
    public void A_reward_the_save_keeps_out_is_blocked()
    {
        Assert.True(SaveBlock.Of(Autumn, Needs, KeepsOutAutumn));
    }

    // Sunlight Collection IV needs III. In a winter save III never shows up, so IV can never be had the normal way either.
    [Fact]
    public void A_reward_that_needs_a_kept_out_reward_is_blocked_at_any_depth()
    {
        Assert.True(SaveBlock.Of(2, Needs, KeepsOutAutumn));
        Assert.True(SaveBlock.Of(3, Needs, KeepsOutAutumn));
    }

    [Fact]
    public void A_reward_whose_needs_the_save_allows_is_not_blocked()
    {
        Assert.False(SaveBlock.Of(5, Needs, KeepsOutAutumn));
        Assert.False(SaveBlock.Of(6, Needs, KeepsOutAutumn));
    }

    [Fact]
    public void Needs_that_loop_still_get_an_answer()
    {
        Assert.False(SaveBlock.Of(7, Needs, KeepsOutAutumn));
        Assert.True(SaveBlock.Of(7, Needs, id => id == 8));
    }
}
