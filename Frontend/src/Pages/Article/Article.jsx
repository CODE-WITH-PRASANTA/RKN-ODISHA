import React from 'react'
import ArticleDetail from '../../Components/ArticleDetail/ArticleDetail'
import ArticleTwo from '../../Components/ArticleTwo/ArticleTwo'
import ArticleThree from '../../Components/ArticleThree/ArticleThree'
import ArticleComments from '../../Components/ArticleComments/ArticleComments'

const Article = () => {
  return (
    <div>
        <ArticleDetail/>
        <ArticleTwo/>
        <ArticleThree/>
        <ArticleComments/>
    </div>
  )
}

export default Article