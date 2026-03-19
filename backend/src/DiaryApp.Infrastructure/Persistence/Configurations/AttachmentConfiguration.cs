using DiaryApp.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace DiaryApp.Infrastructure.Persistence.Configurations;

public class AttachmentConfiguration : IEntityTypeConfiguration<Attachment>
{
    public void Configure(EntityTypeBuilder<Attachment> builder)
    {
        builder.HasKey(a => a.Id);
        builder.Property(a => a.StorageUrl).IsRequired().HasMaxLength(1000);
        builder.Property(a => a.FileName).IsRequired().HasMaxLength(255);
        builder.Property(a => a.Type)
               .HasConversion<string>()
               .HasMaxLength(20);

        builder.HasIndex(a => a.EntryId);

        builder.HasQueryFilter(a => a.DiaryEntry!.DeletedAt == null);
    }
}