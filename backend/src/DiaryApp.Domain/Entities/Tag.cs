namespace DiaryApp.Domain.Entities;

public class Tag
{
    public Guid Id { get; private set; }
    public Guid UserId { get; private set; }
    public string Name { get; private set; } = string.Empty;
    public string ColorHex { get; private set; } = "#6366f1";
    public DateTime CreatedAt { get; private set; }

    public User User { get; private set; } = null!;
    public ICollection<DiaryEntry> DiaryEntries { get; private set; } = new List<DiaryEntry>();

    private Tag() { }

    public static Tag Create(Guid userId, string name, string colorHex = "#6366f1")
    {
        return new Tag
        {
            Id = Guid.NewGuid(),
            UserId = userId,
            Name = name.Trim(),
            ColorHex = colorHex,
            CreatedAt = DateTime.UtcNow
        };
    }
}