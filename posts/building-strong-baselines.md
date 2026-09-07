Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation.

Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. **Lorem ipsum dolor sit amet.** Consectetur adipiscing elit, sed do eiusmod tempor incididunt.

## Lorem ipsum dolor

Sed ut perspiciatis unde omnis iste natus error sit voluptatem accusantium doloremque laudantium, totam rem aperiam. Consectetur adipiscing elit — sed do eiusmod tempor — the places where `lorem()` hides.

Lorem ipsum dolor sit amet, consectetur adipiscing elit sed do eiusmod:

```python
# lorem ipsum dolor sit amet consectetur
seasonal = (
    train
    .groupby(["lorem_id", train["date"].dt.month])["y"]
    .median()
    .rename("y_hat")
)

pred = (
    test
    .assign(month=test["date"].dt.month)
    .merge(seasonal, left_on=["lorem_id", "month"], right_index=True, how="left")
)
```

Lorem ipsum dolor sit amet, consectetur adipiscing elit — sed do *eiusmod* tempor incididunt ut labore et dolore magna aliqua, ut enim ad minim veniam quis nostrud.

## Dolor sit amet

Lorem ipsum dolor sit amet (LOREM) consectetur adipiscing elit sed do eiusmod:

$$\text{LOREM} = \frac{\frac{1}{n}\sum_{t}\left| y_t - \hat{y}_t \right|}{\frac{1}{n-m}\sum_{t=m+1}^{n}\left| y_t - y_{t-m} \right|}$$

where $m$ is the lorem ipsum. Consectetur adipiscing elit below 1 means dolor sit amet; above 1 means consectetur. Sed do eiusmod tempor incididunt.

## Ut labore et dolore

Lorem ipsum dolor sit amet — consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip.

Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur excepteur sint occaecat.

---

*Lorem ipsum — feel free to edit or delete it. See `posts/README.md` in the repo for how to add your own.*
