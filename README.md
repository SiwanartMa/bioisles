# BioIsles

BioIsles is Siwanart Ma’s interactive bioinformatics portfolio. Choose a skill island or open **All projects** to browse my work.

## Add or update a project

1. Copy [`_template/`](./_template/) to `projects/<slug>/`. Choose a short English slug with lowercase letters, numbers and hyphens. For an existing case, edit its folder directly to preserve its URL.
2. Edit `index.qmd`. Lead with a plain-English summary, then explain the problem, your role, the decision, how you checked it and what you delivered.
3. Place cleared figures beside the article. Use English for labels, filenames, captions and alt text. Omit the `image` field if the project has no thumbnail.
4. Run `quarto render` from the repository root and open `_site/index.html`. Check the article and its listing under **All projects** and the selected islands.

```yaml
---
title: "Project title"
description: "Summarise the problem and what your work enabled."
categories: [pipelines]
example: false
order: 10
---
```

The first category appears on the card. All listed categories determine where the card is shown. Lower `order` values appear first. Use `example: true` for fictional demonstrations and `example: false` for cleared, real case studies. If a real case includes a synthetic illustration, label the figure in its caption.

| Skill island | Category ID |
| --- | --- |
| Pipelines | `pipelines` |
| Databases | `databases` |
| Data Harmonisation | `cleaning` |
| AWS Cloud | `aws` |
| Single-cell RNA-seq | `single-cell` |
| Spatial Transcriptomics | `spatial` |

Use a blank line before and after each figure.

```markdown
![Caption describing the figure and its takeaway.](figure.png){fig-alt="Describe the relevant features of the image."}
```

See the published [spatial pancreas workflow](./projects/spatial-pancreas-pipeline/index.qmd) for a case study with a diagram. Figures can be enlarged on the site.

## Preview and deploy

- From the directory containing `_quarto.yml`, run `quarto preview` to review changes locally. Use `quarto render` to rebuild the complete site after adding or removing projects. The build uses Quarto with code execution disabled.
- Set `profile.name` and `profile.linkedin` in [site.js](./site.js) to personalise the home page.
- Push the source files to GitHub. In **Settings → Pages**, choose **GitHub Actions** as the source. The [deployment workflow](./.github/workflows/pages.yml) builds and publishes the site on pushes to `main`. You can also select **Actions → Publish BioIsles → Run workflow**.
- Confirm that the deployment matches the latest commit on `main`. Use **Settings → Pages → Visit site** to verify the public site. Add `#projects` to the home URL to link directly to the project list. Use **Copy link** on individual case studies.
- Edit source files. Quarto generates `_site/` on each build.

[Install Quarto](https://quarto.org/docs/get-started/) · [Configure GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Public content

Use only material cleared for publication. Keep internal code, original tissue images, patient or sample identifiers and other sensitive material outside the repository. Check figure labels and metadata as well as prose. Removing a file from the current branch does not erase it from Git history.

## Site files

- `index.qmd`, `catalogue.ejs` and `app.js` generate and filter the project catalogue.
- `scene.js` and `style.css` control the map and animation. Three.js is bundled under its [licence](./vendor/three-LICENSE.txt).
- `projects/_metadata.yml` applies the shared article layout, figure lightbox and link controls.
