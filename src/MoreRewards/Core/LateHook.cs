using System;

namespace MoreRewards.Core;

/// <summary>
/// A hook placed when a feature first needs it, and tried again each later time until it goes in. Only the first
/// failure is logged, so a hook that keeps failing shows in the log once.
/// </summary>
public sealed class LateHook
{
    private bool _hasFailed;

    public bool IsIn { get; private set; }

    /// <param name="place">Places the hook and says whether it went in. Its argument says whether to log a failure.</param>
    /// <returns>Whether the hook is in now.</returns>
    public bool Try(Func<bool, bool> place)
    {
        if (IsIn) return true;

        IsIn = place(!_hasFailed);
        _hasFailed |= !IsIn;

        return IsIn;
    }
}
