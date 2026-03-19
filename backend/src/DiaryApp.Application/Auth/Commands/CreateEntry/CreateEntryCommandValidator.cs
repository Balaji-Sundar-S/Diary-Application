using FluentValidation;

namespace DiaryApp.Application.Entries.Commands.CreateEntry;

public class CreateEntryCommandValidator : AbstractValidator<CreateEntryCommand>
{
    private static readonly string[] ValidMoods =
        ["happy", "sad", "neutral", "excited", "anxious", "angry", "grateful", "tired"];

    public CreateEntryCommandValidator()
    {
        RuleFor(x => x.Title)
            .NotEmpty().MaximumLength(200);

        RuleFor(x => x.Content)
            .NotEmpty().MaximumLength(50_000);

        RuleFor(x => x.EntryDate)
            .NotEmpty()
            .LessThanOrEqualTo(DateOnly.FromDateTime(DateTime.Today))
            .WithMessage("Entry date cannot be in the future.");

        RuleFor(x => x.Mood)
            .Must(m => m == null || ValidMoods.Contains(m))
            .WithMessage($"Mood must be one of: {string.Join(", ", ValidMoods)}");

        RuleFor(x => x.TagIds)
            .Must(t => t == null || t.Count <= 10)
            .WithMessage("Maximum 10 tags per entry.");
    }
}