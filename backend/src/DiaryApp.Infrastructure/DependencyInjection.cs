using DiaryApp.Application.Common.Interfaces;
using DiaryApp.Domain.Interfaces;
using DiaryApp.Infrastructure.Persistence;
using DiaryApp.Infrastructure.Persistence.Repositories;
using DiaryApp.Infrastructure.Services;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace DiaryApp.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddInfrastructure(
        this IServiceCollection services, IConfiguration config)
    {
        services.AddDbContext<AppDbContext>(options =>
            options.UseNpgsql(
                config.GetConnectionString("Default"),
                b => b.MigrationsAssembly("DiaryApp.Infrastructure")));

        services.AddScoped<IUserRepository, UserRepository>();
        services.AddScoped<IEntryRepository, EntryRepository>();
        services.AddScoped<ITagRepository, TagRepository>();
        services.AddScoped<IEncryptionService, EncryptionService>();
        services.AddScoped<ITokenService, JwtTokenService>();

        return services;
    }
}