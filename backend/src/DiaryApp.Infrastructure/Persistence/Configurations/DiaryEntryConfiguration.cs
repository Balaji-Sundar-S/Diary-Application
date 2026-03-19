using DiaryApp.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace DiaryApp.Infrastructure.Persistence.Configurations;

public class DiaryEntryConfiguration : IEntityTypeConfiguration<DiaryEntry>
{
    public void Configure(EntityTypeBuilder<DiaryEntry> builder)
    {
        builder.HasKey(e => e.Id);
        builder.Property(e => e.Title).IsRequired().HasMaxLength(200);
        builder.Property(e => e.ContentEncrypted).IsRequired();
        builder.Property(e => e.Mood).HasMaxLength(20);

        builder.HasQueryFilter(e => e.DeletedAt == null);

        builder.HasIndex(e => new { e.UserId, e.EntryDate });

        builder.HasMany(e => e.Attachments)
               .WithOne(a => a.DiaryEntry)
               .HasForeignKey(a => a.EntryId)
               .IsRequired(false)
               .OnDelete(DeleteBehavior.Cascade);

        builder.HasMany(e => e.Tags)
               .WithMany(t => t.DiaryEntries)
               .UsingEntity(j => j.ToTable("entry_tags"));
    }
}