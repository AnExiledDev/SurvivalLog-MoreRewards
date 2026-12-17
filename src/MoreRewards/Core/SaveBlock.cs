using System;
using System.Collections.Generic;

namespace MoreRewards.Core;

/// <summary>
/// Since 1.2.24311 the game keeps some rewards out of a save by its kind: a winter save never offers the autumn-only
/// cards, and an autumn save never offers the winter-only ones. A reward that needs one of those can't be had in that
/// save either, however deep the need sits: Sunlight Collection IV needs III, and III is autumn only.
/// </summary>
public static class SaveBlock
{
    /// <param name="needs">Each reward and the rewards it needs first.</param>
    /// <param name="isKeptOut">Whether the save keeps a reward out (GameKey.IsPlanCardBlockedForCurrentSave).</param>
    public static bool Of(int id, IReadOnlyDictionary<int, IReadOnlyList<int>> needs, Func<int, bool> isKeptOut)
    {
        var seen = new HashSet<int> { id };
        var waiting = new Stack<int>();

        waiting.Push(id);

        while (waiting.Count > 0)
        {
            var reward = waiting.Pop();

            if (isKeptOut(reward)) return true;

            if (!needs.TryGetValue(reward, out var first)) continue;

            foreach (var need in first)
            {
                if (seen.Add(need)) waiting.Push(need);
            }
        }

        return false;
    }
}
