namespace DiaryApp.Domain.Entities;

public class DiaryEntry
{
    public Guid Id { get; private set; }
    public Guid UserId { get; private set; }
    public string Title { get; private set; } = string.Empty;
    public string ContentEncrypted { get; private set; } = string.Empty;
    public string? Mood { get; private set; }
    public DateOnly EntryDate { get; private set; }
    public DateTime CreatedAt { get; private set; }
    public DateTime UpdatedAt { get; private set; }
    public DateTime? DeletedAt { get; private set; }

    public User User { get; private set; } = null!;
    public ICollection<Tag> Tags { get; private set; } = new List<Tag>();
    public ICollection<Attachment> Attachments { get; private set; } = new List<Attachment>();

    private DiaryEntry() { }

    public static DiaryEntry Create(
        Guid userId, string title, string contentEncrypted,
        DateOnly entryDate, string? mood = null)
    {
        return new DiaryEntry
        {
            Id = Guid.NewGuid(),
            UserId = userId,
            Title = title.Trim(),
            ContentEncrypted = contentEncrypted,
            Mood = mood,
            EntryDate = entryDate,
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };
    }

    public void Update(string title, string contentEncrypted, string? mood, DateOnly entryDate)
    {
        Title = title.Trim();
        ContentEncrypted = contentEncrypted;
        Mood = mood;
        EntryDate = entryDate;
        UpdatedAt = DateTime.UtcNow;
    }

    public void SoftDelete()
    {
        DeletedAt = DateTime.UtcNow;
        UpdatedAt = DateTime.UtcNow;
    }

    public bool IsDeleted => DeletedAt.HasValue;
}