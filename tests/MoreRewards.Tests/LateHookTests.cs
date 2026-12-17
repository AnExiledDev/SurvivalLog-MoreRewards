using MoreRewards.Core;
using Xunit;

namespace MoreRewards.Tests;

public class LateHookTests
{
    [Fact]
    public void A_hook_that_failed_is_tried_again_next_time()
    {
        var hook = new LateHook();
        var tries = 0;

        hook.Try(_ => { tries++; return false; });
        var isIn = hook.Try(_ => { tries++; return true; });

        Assert.Equal(2, tries);
        Assert.True(isIn);
        Assert.True(hook.IsIn);
    }

    [Fact]
    public void Only_the_first_failure_is_logged()
    {
        // The companion buffs ask for their hooks every time the rewards files are written. A failure in the log
        // each time would fill it with the same line.
        var hook = new LateHook();
        var logged = new List<bool>();

        hook.Try(isLogged => { logged.Add(isLogged); return false; });
        hook.Try(isLogged => { logged.Add(isLogged); return false; });
        hook.Try(isLogged => { logged.Add(isLogged); return false; });

        Assert.Equal(new[] { true, false, false }, logged);
        Assert.False(hook.IsIn);
    }

    [Fact]
    public void A_hook_that_is_in_is_never_placed_again()
    {
        // Placing a Harmony postfix twice runs it twice, and each run adds the companion buffs again.
        var hook = new LateHook();
        var tries = 0;

        hook.Try(_ => { tries++; return true; });
        var isIn = hook.Try(_ => { tries++; return true; });

        Assert.Equal(1, tries);
        Assert.True(isIn);
    }
}
