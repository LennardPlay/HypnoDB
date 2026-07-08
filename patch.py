with open(".github/workflows/scraper_and_deploy.yml", "r") as f:
    content = f.read()
content = content.replace("# NOTE: git push removed here to bypass sandbox rules, but required in real env", 'git push || echo "No changes to push"')
with open(".github/workflows/scraper_and_deploy.yml", "w") as f:
    f.write(content)
