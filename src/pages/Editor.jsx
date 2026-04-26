import { Form, Formik, Field } from 'formik'
import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQueryClient } from 'react-query'
import axios from 'axios'
import { FormErrors, TagsInput } from '../components'
import { useArticleQuery, useLocalDraft } from '../hooks'

function Editor() {
  const navigate = useNavigate()
  const articleQuery = useArticleQuery()
  const queryClient = useQueryClient()
  const article = articleQuery?.data?.article || {}
  const { slug } = article

  const { hasDraft, saveDraft, loadDraft, clearDraft } = useLocalDraft(slug)
  const [showRestorePrompt, setShowRestorePrompt] = useState(false)
  const [initialValues, setInitialValues] = useState(null)

  useEffect(() => {
    if (slug) {
      const draft = loadDraft()
      if (draft) {
        setShowRestorePrompt(true)
      }
    }
  }, [slug, loadDraft])

  useEffect(() => {
    if (!slug && hasDraft) {
      const draft = loadDraft()
      if (draft) {
        setInitialValues(draft)
      }
    }
  }, [slug, hasDraft, loadDraft])

  function handleRestoreDraft() {
    const draft = loadDraft()
    if (draft) {
      setInitialValues(draft)
    }
    setShowRestorePrompt(false)
  }

  function handleUseServerData() {
    setShowRestorePrompt(false)
  }

  function handleClearDraft() {
    clearDraft()
    setShowRestorePrompt(false)
  }

  async function onSubmit(values, { setErrors }) {
    try {
      const { data } = await axios[slug ? 'put' : 'post'](`/articles${slug ? `/${slug}` : ''}`, { article: values })

      if (slug) {
        queryClient.invalidateQueries(`/articles/${slug}`)
      } else {
        queryClient.invalidateQueries('/articles')
      }

      clearDraft()
      navigate(`/article/${data?.article?.slug}`)
    } catch (error) {
      const { status, data } = error.response

      if (status === 422) {
        setErrors(data.errors)
      }
    }
  }

  const defaultValues = {
    title: article?.title || '',
    description: article?.description || '',
    body: article?.body || '',
    tagList: article?.tagList || [],
  }

  const formInitialValues = initialValues || defaultValues

  return (
    <div className="editor-page">
      <div className="container page">
        <div className="row">
          <div className="col-md-10 offset-md-1 col-xs-12">
            {showRestorePrompt && (
              <div className="alert alert-info" style={{ marginBottom: '20px' }}>
                <p style={{ margin: '0 0 10px 0' }}>检测到未保存的草稿，是否恢复？</p>
                <button
                  type="button"
                  className="btn btn-sm btn-primary"
                  style={{ marginRight: '10px' }}
                  onClick={handleRestoreDraft}
                >
                  恢复草稿
                </button>
                <button
                  type="button"
                  className="btn btn-sm btn-secondary"
                  style={{ marginRight: '10px' }}
                  onClick={handleUseServerData}
                >
                  使用服务器数据
                </button>
                <button
                  type="button"
                  className="btn btn-sm btn-outline-danger"
                  onClick={handleClearDraft}
                >
                  清空草稿
                </button>
              </div>
            )}

            <Formik
              onSubmit={onSubmit}
              initialValues={formInitialValues}
              enableReinitialize
            >
              {({ isSubmitting, values }) => {
                useEffect(() => {
                  saveDraft(values)
                }, [values, saveDraft])

                return (
                  <>
                    <FormErrors />
                    <Form>
                      <fieldset disabled={isSubmitting}>
                        <fieldset className="form-group">
                          <Field
                            name="title"
                            type="text"
                            className="form-control form-control-lg"
                            placeholder="Article Title"
                          />
                        </fieldset>
                        <fieldset className="form-group">
                          <Field
                            name="description"
                            type="text"
                            className="form-control"
                            placeholder="What's this article about?"
                          />
                        </fieldset>
                        <fieldset className="form-group">
                          <Field
                            name="body"
                            as="textarea"
                            className="form-control"
                            rows={8}
                            placeholder="Write your article (in markdown)"
                          />
                        </fieldset>
                        <fieldset className="form-group">
                          <Field name="tagList" component={TagsInput} />
                        </fieldset>
                        <button
                          className="btn btn-lg pull-xs-right btn-primary"
                          type="submit"
                          style={{ marginLeft: '10px' }}
                        >
                          Publish Article
                        </button>
                        {hasDraft && (
                          <button
                            type="button"
                            className="btn btn-lg pull-xs-right btn-outline-secondary"
                            onClick={(e) => {
                              e.preventDefault()
                              clearDraft()
                              setInitialValues(defaultValues)
                            }}
                          >
                            清空草稿
                          </button>
                        )}
                      </fieldset>
                    </Form>
                  </>
                )
              }}
            </Formik>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Editor
